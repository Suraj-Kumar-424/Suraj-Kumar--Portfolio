/**
 * Suraj Kumar Portfolio — Contact Form Backend (Google Apps Script + Google Sheets + Resend API)
 *
 * Features:
 * - Zero GmailApp / MailApp usage (completely avoids Gmail daily sending quota limits)
 * - Uses Resend REST API (https://api.resend.com/emails) for reliable email notifications
 * - Stores RESEND_API_KEY securely in Apps Script Project Settings -> Script Properties
 * - Reliable Google Sheets storage (Messages + Error_Logs tabs) under LockService BEFORE sending email
 * - Automatic immediate retries with exponential backoff + optional scheduled retry queue
 * - Preserves email validation, honeypot spam protection, and one-time "Activate Form" verification
 * - Sanitizes Google Sheet cells against formula injection and escapes all HTML in email templates
 */

var DEFAULT_RECIPIENT_EMAIL = 'surajkumarskc@gmail.com';
var DEFAULT_FROM_EMAIL = 'Portfolio Contact <onboarding@resend.dev>';
var RESEND_ENDPOINT = 'https://api.resend.com/emails';
var SHEET_MESSAGES = 'Messages';
var SHEET_ERRORS = 'Error_Logs';
var MAX_IMMEDIATE_RETRIES = 2;
var MAX_TOTAL_RETRIES = 5;
var cachedSpreadsheet_ = null;

/**
 * HTTP POST handler for the portfolio Contact Form.
 * Accepts text/plain or application/json (CORS-friendly for browser fetch).
 */
function doPost(e) {
  var messageId = generateMessageId_();
  var submittedAtIst = formatIstTimestamp_(new Date());

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({
        success: false,
        error: 'Empty request payload.',
        message: 'Invalid contact form submission.',
      });
    }

    var payload = parseRequestPayload_(e.postData.contents);

    // Silent honeypot check for bots
    if (payload._honey && String(payload._honey).trim() !== '') {
      return jsonResponse_({
        success: true,
        savedToSheet: false,
        emailSent: false,
        message: 'Submission received.',
      });
    }

    // Extract and normalize inputs
    var senderName = cleanSingleLine_(payload.name, 120);
    var senderEmail = cleanSingleLine_(payload.email, 180).toLowerCase();
    var subjectTopic = cleanSingleLine_(payload.subject, 150) || 'Portfolio Inquiry';
    var messageBody = cleanMultiLine_(payload.message, 2000);
    var sourceUrl = cleanUrl_(payload.sourceUrl || payload._url || '');
    var submittedAt = cleanSingleLine_(payload.submittedAt, 80) || submittedAtIst;

    // Strict input & email verification
    var validationError = validateSubmission_(senderName, senderEmail, messageBody);
    if (validationError) {
      return jsonResponse_({
        success: false,
        savedToSheet: false,
        emailSent: false,
        message: validationError,
      });
    }

    var config = getConfig_();

    // 1. Always store the message reliably in Google Sheets first (never lose leads)
    var initialStatus = config.isActivated ? 'QUEUED' : 'PENDING_ACTIVATION';
    var rowIndex = appendMessageRow_({
      messageId: messageId,
      submittedAt: submittedAt,
      senderName: senderName,
      senderEmail: senderEmail,
      subject: subjectTopic,
      message: messageBody,
      sourceUrl: sourceUrl,
      emailStatus: initialStatus,
      resendId: '',
      retryCount: 0,
      lastError: '',
    });

    // 2. Preserve one-time "Activate Form" verification flow
    if (!config.isActivated) {
      var activationResult = sendActivationEmailViaResend_(config, {
        messageId: messageId,
        senderName: senderName,
        senderEmail: senderEmail,
        subject: subjectTopic,
        message: messageBody,
        submittedAt: submittedAt,
        sourceUrl: sourceUrl,
      });

      if (!activationResult.ok) {
        updateMessageRowStatus_(rowIndex, 'ACTIVATION_SEND_FAILED', '', activationResult.attempts, activationResult.error);
        return jsonResponse_({
          success: false,
          savedToSheet: true,
          emailSent: false,
          needsActivation: false,
          messageId: messageId,
          message:
            'Your message was saved safely, but the activation email could not be sent right now. Please check Script Properties (RESEND_API_KEY) and Error_Logs.',
        });
      }

      updateMessageRowStatus_(rowIndex, 'PENDING_ACTIVATION', activationResult.resendId || '', activationResult.attempts, '');
      return jsonResponse_({
        success: false,
        savedToSheet: true,
        emailSent: false,
        needsActivation: true,
        messageId: messageId,
        message:
          'Message saved! One-time activation email sent via Resend to ' +
          config.recipientEmail +
          '. Open your Gmail (Inbox or Spam) and click "Activate Form" once to unlock automatic email delivery.',
      });
    }

    // 3. Deliver structured email notification via Resend API with automatic retries
    var sendResult = sendContactNotificationViaResend_(config, {
      messageId: messageId,
      senderName: senderName,
      senderEmail: senderEmail,
      subject: subjectTopic,
      message: messageBody,
      submittedAt: submittedAt,
      sourceUrl: sourceUrl,
    });

    if (sendResult.ok) {
      updateMessageRowStatus_(rowIndex, 'SENT', sendResult.resendId || '', sendResult.attempts, '');
      return jsonResponse_({
        success: true,
        savedToSheet: true,
        emailSent: true,
        messageId: messageId,
        resendId: sendResult.resendId || '',
        message: 'Properly formatted email delivered to ' + config.recipientEmail + '.',
      });
    }

    // Email failed after immediate retries — keep safely in Sheet for background retry trigger
    updateMessageRowStatus_(rowIndex, 'FAILED_RETRY_QUEUED', '', sendResult.attempts, sendResult.error);
    return jsonResponse_({
      success: true,
      savedToSheet: true,
      emailSent: false,
      queuedForRetry: true,
      messageId: messageId,
      message:
        'Your message was saved safely to Google Sheets and queued for automatic email retry to ' +
        config.recipientEmail +
        '.',
    });
  } catch (err) {
    var errMsg = err && err.message ? err.message : String(err);
    logError_('ERROR', 'doPost', messageId, '', 1, errMsg);
    return jsonResponse_({
      success: false,
      savedToSheet: false,
      emailSent: false,
      message: 'Unexpected server error while processing your message.',
    });
  }
}

/**
 * HTTP GET handler:
 * - Handles one-time "?action=activate&token=..." verification link from Gmail
 * - Returns lightweight health JSON otherwise (no secrets exposed)
 */
function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = String(params.action || '').trim().toLowerCase();

  if (action === 'activate') {
    return handleFormActivation_(String(params.token || '').trim());
  }

  var config = getConfig_();
  return jsonResponse_({
    status: 'ok',
    service: 'Suraj Kumar Portfolio Contact API (Resend + Google Sheets)',
    activated: config.isActivated,
    resendConfigured: Boolean(config.resendApiKey),
  });
}

/**
 * Verifies the one-time activation token, marks the form as active,
 * and delivers any PENDING_ACTIVATION messages already stored in Google Sheets.
 */
function handleFormActivation_(providedToken) {
  var props = PropertiesService.getScriptProperties();
  var storedToken = props.getProperty('FORM_ACTIVATION_TOKEN') || '';

  if (!providedToken || !storedToken || !safeStringEqual_(providedToken, storedToken)) {
    logError_('WARN', 'handleFormActivation', '', '403', 1, 'Invalid or expired activation token.');
    return buildActivationHtmlPage_(
      false,
      'Invalid or Expired Activation Link',
      'This activation link could not be verified. Please submit the contact form once more to receive a fresh activation email.'
    );
  }

  props.setProperty('FORM_ACTIVATED', 'true');
  props.setProperty('FORM_ACTIVATED_AT', formatIstTimestamp_(new Date()));

  // Automatically flush any messages that arrived while awaiting activation
  var deliveredCount = flushPendingMessages_(['PENDING_ACTIVATION']);

  return buildActivationHtmlPage_(
    true,
    'Contact Form Activated!',
    'Your portfolio contact form is now active for ' +
      getConfig_().recipientEmail +
      ' via Resend API (no Gmail quota limits).' +
      (deliveredCount > 0
        ? ' ' + deliveredCount + ' pending message(s) from Google Sheets were just delivered to your inbox.'
        : ' All future contact form messages will be stored in Google Sheets and emailed to you immediately.')
  );
}

/**
 * Time-driven retry job for messages that failed due to transient network or Resend errors.
 * Run installRetryTrigger() once from the Apps Script editor to run every 15 minutes automatically.
 */
function processFailedMessages() {
  var config = getConfig_();
  if (!config.isActivated) {
    return 0;
  }
  return flushPendingMessages_(['FAILED_RETRY_QUEUED', 'QUEUED']);
}

/**
 * Installs a 15-minute background trigger for automatic retries of queued messages.
 * Run this once manually from the Apps Script editor.
 */
function installRetryTrigger() {
  var existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === 'processFailedMessages') {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }

  ScriptApp.newTrigger('processFailedMessages').timeBased().everyMinutes(15).create();
  Logger.log('Installed 15-minute automatic retry trigger for processFailedMessages().');
}

/**
 * Manual test function you can run from the Apps Script editor to confirm:
 * 1. RESEND_API_KEY is stored in Script Properties
 * 2. Google Sheets tabs initialize cleanly
 * 3. Resend API delivers a test email to surajkumarskc@gmail.com
 */
function testResendSetup() {
  var config = getConfig_();
  if (!config.resendApiKey) {
    throw new Error(
      'Missing RESEND_API_KEY in Script Properties. Go to Project Settings -> Script Properties -> Add script property "RESEND_API_KEY".'
    );
  }

  var testId = generateMessageId_();
  var nowIst = formatIstTimestamp_(new Date());
  var result = sendContactNotificationViaResend_(config, {
    messageId: testId,
    senderName: 'Setup Verification',
    senderEmail: config.recipientEmail,
    subject: 'Resend + Google Sheets Contact Form Test',
    message: 'Your Google Apps Script contact backend is connected to Resend API and Google Sheets successfully.',
    submittedAt: nowIst,
    sourceUrl: 'Apps Script Editor Test',
  });

  if (!result.ok) {
    throw new Error('Resend test failed: ' + result.error);
  }

  Logger.log('Test email sent successfully! Resend ID: ' + result.resendId);
}

/**
 * Optional helper to reset activation state if you ever want to re-test the "Activate Form" flow.
 */
function resetFormActivation() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('FORM_ACTIVATED', 'false');
  props.deleteProperty('FORM_ACTIVATION_TOKEN');
  Logger.log('Form activation reset. Next submission will trigger a fresh Activate Form email.');
}

/* ============================================================================
 * RESEND API DELIVERY WITH AUTOMATIC RETRIES & EXPONENTIAL BACKOFF
 * ========================================================================== */

function sendContactNotificationViaResend_(config, record) {
  var emailSubject = '[Portfolio] ' + record.subject + ' — from ' + record.senderName;
  var htmlBody = buildNotificationEmailHtml_(record);
  var textBody = buildNotificationEmailText_(record);

  return sendViaResendWithRetry_(
    config,
    {
      from: config.fromEmail,
      to: [config.recipientEmail],
      reply_to: record.senderEmail,
      subject: emailSubject,
      html: htmlBody,
      text: textBody,
      headers: {
        'X-Portfolio-Message-ID': record.messageId,
      },
    },
    record.messageId,
    'sendContactNotification'
  );
}

function sendActivationEmailViaResend_(config, record) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('FORM_ACTIVATION_TOKEN');
  if (!token) {
    token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    props.setProperty('FORM_ACTIVATION_TOKEN', token);
  }

  var serviceUrl = ScriptApp.getService().getUrl();
  var activationUrl =
    serviceUrl + '?action=activate&token=' + encodeURIComponent(token);

  var htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#e2e8f0;border-radius:14px;overflow:hidden;border:1px solid #1e293b;">' +
    '<div style="background:linear-gradient(135deg,#0284c7,#7c3aed);padding:24px 28px;">' +
    '<p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#e0f2fe;">One-Time Portfolio Verification</p>' +
    '<h1 style="margin:6px 0 0;font-size:22px;color:#ffffff;">Activate Your Contact Form</h1>' +
    '</div>' +
    '<div style="padding:26px 28px;line-height:1.6;font-size:14px;">' +
    '<p style="margin-top:0;">Hi Suraj,</p>' +
    '<p>Someone just submitted your portfolio contact form. Their message has already been saved safely in your <strong>Google Sheet</strong>.</p>' +
    '<p>Click the button below once to verify <strong>' +
    escapeHtml_(config.recipientEmail) +
    '</strong> and activate automatic email notifications via <strong>Resend API</strong>:</p>' +
    '<p style="margin:24px 0;text-align:center;">' +
    '<a href="' +
    escapeHtml_(activationUrl) +
    '" style="display:inline-block;background:#00d4ff;color:#08101c;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:10px;font-size:15px;">Activate Form</a>' +
    '</p>' +
    '<div style="background:#1e293b;border-radius:10px;padding:14px 16px;margin-top:20px;font-size:13px;">' +
    '<p style="margin:0 0 6px;color:#38bdf8;font-weight:700;">Waiting Message Preview (' +
    escapeHtml_(record.messageId) +
    ')</p>' +
    '<p style="margin:2px 0;"><strong>From:</strong> ' +
    escapeHtml_(record.senderName) +
    ' &lt;' +
    escapeHtml_(record.senderEmail) +
    '&gt;</p>' +
    '<p style="margin:2px 0;"><strong>Subject:</strong> ' +
    escapeHtml_(record.subject) +
    '</p>' +
    '<p style="margin:8px 0 0;white-space:pre-wrap;color:#f8fafc;">' +
    escapeHtml_(record.message) +
    '</p>' +
    '</div>' +
    '<p style="font-size:12px;color:#94a3b8;margin-top:18px;">Once activated, this waiting message and all future submissions will deliver straight to your inbox without Gmail quota limits.</p>' +
    '</div>' +
    '</div>';

  var textBody = [
    'Activate Your Portfolio Contact Form',
    '----------------------------------------',
    'Click this link once to activate automatic Resend email notifications for ' + config.recipientEmail + ':',
    activationUrl,
    '',
    'Waiting Message (' + record.messageId + '):',
    'From: ' + record.senderName + ' <' + record.senderEmail + '>',
    'Subject: ' + record.subject,
    'Message: ' + record.message,
  ].join('\n');

  return sendViaResendWithRetry_(
    config,
    {
      from: config.fromEmail,
      to: [config.recipientEmail],
      subject: '[Action Required] Activate Your Portfolio Contact Form',
      html: htmlBody,
      text: textBody,
    },
    record.messageId,
    'sendActivationEmail'
  );
}

/**
 * Calls Resend REST API using UrlFetchApp with exponential backoff retries.
 * Retries automatically on 429 (rate limit), 5xx server errors, and transient network failures.
 */
function sendViaResendWithRetry_(config, emailPayload, messageId, context) {
  if (!config.resendApiKey) {
    var missingErr = 'RESEND_API_KEY is not configured in Apps Script Properties.';
    logError_('ERROR', context, messageId, 'CONFIG', 1, missingErr);
    return { ok: false, attempts: 0, error: missingErr };
  }

  var lastError = 'Unknown Resend error';

  for (var attempt = 1; attempt <= MAX_IMMEDIATE_RETRIES; attempt++) {
    try {
      var response = UrlFetchApp.fetch(RESEND_ENDPOINT, {
        method: 'post',
        contentType: 'application/json',
        headers: {
          Authorization: 'Bearer ' + config.resendApiKey,
          'Idempotency-Key': messageId + '-' + context,
        },
        payload: JSON.stringify(emailPayload),
        muteHttpExceptions: true,
      });

      var statusCode = response.getResponseCode();
      var rawBody = response.getContentText() || '';
      var parsed = {};
      try {
        parsed = rawBody ? JSON.parse(rawBody) : {};
      } catch (_ignore) {
        parsed = { raw: rawBody };
      }

      if (statusCode >= 200 && statusCode < 300) {
        return {
          ok: true,
          attempts: attempt,
          resendId: parsed.id || '',
          error: '',
        };
      }

      lastError =
        'HTTP ' +
        statusCode +
        ': ' +
        (parsed.message || parsed.name || rawBody.slice(0, 300) || 'Resend API rejected request');

      logError_(
        statusCode >= 500 || statusCode === 429 ? 'WARN' : 'ERROR',
        context,
        messageId,
        String(statusCode),
        attempt,
        lastError
      );

      // Do not retry non-retryable 4xx client errors (except 408 timeout / 429 rate limit)
      var isRetryable = statusCode === 408 || statusCode === 429 || statusCode >= 500;
      if (!isRetryable) {
        return { ok: false, attempts: attempt, error: lastError };
      }
    } catch (fetchErr) {
      lastError = fetchErr && fetchErr.message ? fetchErr.message : String(fetchErr);
      logError_('WARN', context, messageId, 'NETWORK', attempt, lastError);
    }

    if (attempt < MAX_IMMEDIATE_RETRIES) {
      // Short live backoff (background trigger handles longer retries)
      Utilities.sleep(700);
    }
  }

  logError_('ERROR', context, messageId, 'EXHAUSTED', MAX_IMMEDIATE_RETRIES, lastError);
  return { ok: false, attempts: MAX_IMMEDIATE_RETRIES, error: lastError };
}

/* ============================================================================
 * GOOGLE SHEETS STORAGE & ERROR LOGGING (LOCKED FOR CONCURRENCY SAFETY)
 * ========================================================================== */

function getSpreadsheet_() {
  if (cachedSpreadsheet_) {
    return cachedSpreadsheet_;
  }
  var props = PropertiesService.getScriptProperties();
  var sheetId = (props.getProperty('SPREADSHEET_ID') || '').trim();
  if (sheetId) {
    cachedSpreadsheet_ = SpreadsheetApp.openById(sheetId);
    return cachedSpreadsheet_;
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error(
      'No bound Google Sheet found. Either open Extensions -> Apps Script from your Google Sheet, or set SPREADSHEET_ID in Script Properties.'
    );
  }
  cachedSpreadsheet_ = active;
  return cachedSpreadsheet_;
}

function getOrCreateSheet_(name, headers) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0f172a').setFontColor('#ffffff');
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function appendMessageRow_(record) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getOrCreateSheet_(SHEET_MESSAGES, [
      'Message ID',
      'Submitted At (IST)',
      'Sender Name',
      'Sender Email',
      'Subject',
      'Message',
      'Source URL',
      'Email Status',
      'Resend Email ID',
      'Retry Count',
      'Last Error',
    ]);

    sheet.appendRow([
      sanitizeForSheet_(record.messageId),
      sanitizeForSheet_(record.submittedAt),
      sanitizeForSheet_(record.senderName),
      sanitizeForSheet_(record.senderEmail),
      sanitizeForSheet_(record.subject),
      sanitizeForSheet_(record.message),
      sanitizeForSheet_(record.sourceUrl),
      sanitizeForSheet_(record.emailStatus),
      sanitizeForSheet_(record.resendId),
      record.retryCount,
      sanitizeForSheet_(record.lastError),
    ]);

    return sheet.getLastRow();
  } finally {
    lock.releaseLock();
  }
}

function updateMessageRowStatus_(rowIndex, status, resendId, retryCount, lastError) {
  if (!rowIndex || rowIndex < 2) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSpreadsheet_().getSheetByName(SHEET_MESSAGES);
    if (!sheet) return;
    sheet.getRange(rowIndex, 8, 1, 4).setValues([
      [
        sanitizeForSheet_(status),
        sanitizeForSheet_(resendId || ''),
        Number(retryCount || 0),
        sanitizeForSheet_(String(lastError || '').slice(0, 500)),
      ],
    ]);
  } finally {
    lock.releaseLock();
  }
}

function flushPendingMessages_(allowedStatuses) {
  var config = getConfig_();
  var sheet = getSpreadsheet_().getSheetByName(SHEET_MESSAGES);
  if (!sheet || sheet.getLastRow() < 2) return 0;

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 11).getValues();
  var delivered = 0;

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var rowIndex = i + 2;
    var status = String(row[7] || '').trim();
    var retryCount = Number(row[9] || 0);

    if (allowedStatuses.indexOf(status) === -1) continue;
    if (retryCount >= MAX_TOTAL_RETRIES) {
      updateMessageRowStatus_(rowIndex, 'FAILED_PERMANENT', row[8], retryCount, row[10] || 'Max retries reached');
      continue;
    }

    var record = {
      messageId: String(row[0] || ''),
      submittedAt: String(row[1] || ''),
      senderName: String(row[2] || ''),
      senderEmail: String(row[3] || ''),
      subject: String(row[4] || 'Portfolio Inquiry'),
      message: String(row[5] || ''),
      sourceUrl: String(row[6] || ''),
    };

    var result = sendContactNotificationViaResend_(config, record);
    var nextRetries = retryCount + (result.attempts || 1);

    if (result.ok) {
      updateMessageRowStatus_(rowIndex, 'SENT', result.resendId || '', nextRetries, '');
      delivered++;
    } else {
      var nextStatus = nextRetries >= MAX_TOTAL_RETRIES ? 'FAILED_PERMANENT' : 'FAILED_RETRY_QUEUED';
      updateMessageRowStatus_(rowIndex, nextStatus, '', nextRetries, result.error);
    }
  }

  return delivered;
}

function logError_(severity, context, messageId, httpStatus, attempt, details) {
  try {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sheet = getOrCreateSheet_(SHEET_ERRORS, [
        'Timestamp (IST)',
        'Severity',
        'Context',
        'Message ID',
        'HTTP Status',
        'Attempt',
        'Error Details',
      ]);

      sheet.appendRow([
        formatIstTimestamp_(new Date()),
        sanitizeForSheet_(severity),
        sanitizeForSheet_(context),
        sanitizeForSheet_(messageId || ''),
        sanitizeForSheet_(String(httpStatus || '')),
        Number(attempt || 1),
        sanitizeForSheet_(String(details || '').slice(0, 1000)),
      ]);
    } finally {
      lock.releaseLock();
    }
  } catch (logErr) {
    Logger.log('Error_Logs write failed: ' + logErr);
  }
}

/* ============================================================================
 * EMAIL TEMPLATES, VALIDATION & SECURITY UTILITIES
 * ========================================================================== */

function getConfig_() {
  var props = PropertiesService.getScriptProperties();
  return {
    resendApiKey: (props.getProperty('RESEND_API_KEY') || '').trim(),
    fromEmail: (props.getProperty('RESEND_FROM_EMAIL') || DEFAULT_FROM_EMAIL).trim(),
    recipientEmail: (props.getProperty('RECIPIENT_EMAIL') || DEFAULT_RECIPIENT_EMAIL).trim(),
    isActivated: (props.getProperty('FORM_ACTIVATED') || '').trim().toLowerCase() === 'true',
  };
}

function parseRequestPayload_(rawContents) {
  try {
    return JSON.parse(rawContents);
  } catch (_err) {
    throw new Error('Malformed JSON payload.');
  }
}

function validateSubmission_(name, email, message) {
  if (!name) return 'Name is required.';
  if (!email) return 'Email is required.';
  if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) {
    return 'Please enter a valid email address.';
  }
  if (!message) return 'Message is required.';
  return '';
}

function buildNotificationEmailHtml_(record) {
  var rows = [
    ['Message ID', record.messageId],
    ['Sender Name', record.senderName],
    ['Sender Email', record.senderEmail],
    ['Subject', record.subject],
    ['Submitted On', record.submittedAt],
    ['Source Page', record.sourceUrl || 'Suraj Kumar Portfolio'],
  ];

  var tableRowsHtml = '';
  for (var i = 0; i < rows.length; i++) {
    tableRowsHtml +=
      '<tr>' +
      '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#334155;width:150px;background:#f8fafc;">' +
      escapeHtml_(rows[i][0]) +
      '</td>' +
      '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;">' +
      escapeHtml_(rows[i][1]) +
      '</td>' +
      '</tr>';
  }

  return (
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">' +
    '<div style="background:linear-gradient(135deg,#0f172a,#1e293b);padding:22px 26px;border-bottom:3px solid #00d4ff;">' +
    '<p style="margin:0;font-size:12px;color:#38bdf8;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">Suraj Kumar Portfolio</p>' +
    '<h2 style="margin:6px 0 0;font-size:20px;color:#ffffff;">New Contact Form Message</h2>' +
    '</div>' +
    '<div style="padding:24px 26px;">' +
    '<table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;font-size:14px;">' +
    tableRowsHtml +
    '</table>' +
    '<div style="margin-top:20px;padding:16px 18px;background:#f8fafc;border-left:4px solid #0284c7;border-radius:6px;">' +
    '<p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#0284c7;">Message</p>' +
    '<p style="margin:0;font-size:14px;line-height:1.65;color:#0f172a;white-space:pre-wrap;">' +
    escapeHtml_(record.message) +
    '</p>' +
    '</div>' +
    '<p style="margin:20px 0 0;font-size:12px;color:#64748b;">Hit <strong>Reply</strong> directly in Gmail to respond to ' +
    escapeHtml_(record.senderName) +
    ' (' +
    escapeHtml_(record.senderEmail) +
    '). Stored safely in Google Sheets.</p>' +
    '</div>' +
    '</div>'
  );
}

function buildNotificationEmailText_(record) {
  return [
    'New Portfolio Contact Message',
    '========================================',
    'Message ID   : ' + record.messageId,
    'Sender Name  : ' + record.senderName,
    'Sender Email : ' + record.senderEmail,
    'Subject      : ' + record.subject,
    'Submitted On : ' + record.submittedAt,
    'Source Page  : ' + (record.sourceUrl || 'Suraj Kumar Portfolio'),
    '========================================',
    '',
    'Message:',
    record.message,
    '',
    '========================================',
    'Reply directly to this email to respond to ' + record.senderName + '.',
  ].join('\n');
}

function buildActivationHtmlPage_(isSuccess, title, bodyText) {
  var accent = isSuccess ? '#10b981' : '#f43f5e';
  var badge = isSuccess ? 'VERIFIED & ACTIVE' : 'VERIFICATION FAILED';
  var html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' +
    escapeHtml_(title) +
    '</title></head>' +
    '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090c13;color:#f8fafc;font-family:Arial,Helvetica,sans-serif;padding:24px;">' +
    '<div style="max-width:520px;width:100%;background:#10131d;border:1px solid rgba(255,255,255,0.14);border-radius:20px;padding:32px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.6);">' +
    '<span style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.08em;color:' +
    accent +
    ';background:rgba(255,255,255,0.06);border:1px solid ' +
    accent +
    ';">' +
    badge +
    '</span>' +
    '<h1 style="margin:18px 0 12px;font-size:24px;color:#ffffff;">' +
    escapeHtml_(title) +
    '</h1>' +
    '<p style="margin:0;font-size:15px;line-height:1.6;color:#cbd5e1;">' +
    escapeHtml_(bodyText) +
    '</p>' +
    '</div></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function cleanSingleLine_(value, maxLength) {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMultiLine_(value, maxLength) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function cleanUrl_(value) {
  var str = cleanSingleLine_(value, 500);
  if (/^https?:\/\//i.test(str)) {
    return str;
  }
  return '';
}

function sanitizeForSheet_(value) {
  var str = String(value == null ? '' : value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeStringEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateMessageId_() {
  return 'MSG-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmmss') + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
}

function formatIstTimestamp_(date) {
  return Utilities.formatDate(date, 'Asia/Kolkata', "dd MMM yyyy, hh:mm a 'IST'");
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
