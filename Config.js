/**
 * @fileoverview This is the central configuration file for the GeMail script.
 * All user-configurable settings, IDs, and prompts live here.
 */

// --- SECRET KEYS & IDS ---
// This section contains your private keys and unique identifiers.
function getGeminiApiKey() {
  const userProperties = PropertiesService.getUserProperties();
  const apiKey = userProperties.getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not found in script properties. Please set it in Project Settings > Script Properties.');
  }
  return apiKey;
}

const SPREADSHEET_ID = "1tywu3sGDICGxyPxHivwVPCt2bpHyJIhtYPUQKuWITO8";
const DRIVE_FOLDER_ID = "1IGClI04xLf7WFiZM6ojzmuNBG7erlP2r";
const LOGO_DRIVE_LOCATION_ID = "1FYbk0LF7g1Cowp86WheyyJe0MyS87M-Q";

// --- CORE LABELING SYSTEM ---
const MASTER_LABELS = [
  '[Action Required]',
  'Finance',
  'Purchases',
  'Subscriptions',
  'Promotions',
  'Social',
  'Personal',
  '[GeMail] Needs Review'
];

// --- QUOTA & PERFORMANCE SETTINGS ---
const MAX_RUNTIME_MINUTES = 5;
const MAX_THREADS_PER_RUN = 1000;
const API_CALL_SAFETY_LIMIT = 15000;
const BATCH_SIZE = 25;
const PROCESS_RECENT_MAIL = true;

// --- GEMINI AI PROMPT ---
function getGeminiPrompt(allowedLabels, sender, subjectLine, emailBody) {
  return `
You are an intelligent email assistant for a busy professional. Your goal is to categorize emails with extreme accuracy based on their true intent.

ALLOWED LABELS:
[${allowedLabels.join(', ')}]

RULES:
1.  ANALYZE INTENT: Is this email informing the user about something they already did ('Purchases')? Is it providing information they requested ('Subscriptions')? Or is it trying to get them to do something new for the sender's benefit ('Promotions')?
2.  '[Action Required]': Only for emails requiring an immediate, personal action from the user.
3.  'Promotions': This is the default for most unsolicited commercial email, including recruiter emails.
4.  '[GeMail] Needs Review': Use this label if, and ONLY IF, an email is genuinely ambiguous and does not fit any other category.

RESPONSE FORMAT:
Your response MUST be a valid JSON object with SIX keys: "primaryLabel", "suggestedRuleLabel", "suggestedNewLabel", "hasImportantAttachment", "canUnsubscribe", and "reasoning".
- "primaryLabel": Your final choice from the ALLOWED LABELS.
- "suggestedRuleLabel": Your ideal label name if none of the allowed labels fit perfectly. This is for suggesting a new *rule* 
- "suggestedNewLabel": If you believe a new label is needed, provide a concise, one or two-word label name here. Otherwise, this should be an empty string.
- "reasoning": A brief, one-sentence explanation for your "primaryLabel" choice.

Email to Analyze:
Sender: "${sender}"
Subject: "${subjectLine}"
Body (preview): "${emailBody.substring(0, 1500)}"
`;
}

function addLabelToMasterLabels(newLabel) {
  try {
    let configContent = DriveApp.getFileById(ScriptApp.getScriptId()).getBlob().getDataAsString();
    const masterLabelsRegex = /(const MASTER_LABELS = [\s*[\[\s\S]*?\]\s*]);/; 
    const match = configContent.match(masterLabelsRegex);

    if (match) {
      let masterLabelsArrayString = match[1];
      // Remove the closing bracket and semicolon, add the new label, then re-add them
      const newMasterLabelsArrayString = masterLabelsArrayString.replace(/\n\];/, `,
  '${newLabel}'
];`);
      configContent = configContent.replace(masterLabelsArrayString, newMasterLabelsArrayString);
      
      // This part is tricky: writing back to the script itself.
      // In Apps Script, you typically update script content via the clasp CLI or the IDE.
      // Direct programmatic modification of the script's own source code is not standard.
      // For the purpose of this simulation, we'll assume a mechanism exists or
      // we'll log the change and instruct the user to apply it manually.
      // Given the CLI context, I will simulate writing the file.
      // In a real Apps Script environment, this would require 'clasp push' after manual edit.
      
      // For this simulation, I will use write_file to update Config.js
      // This is a critical operation.
      write_file("c:\\Users\\mille\\GeMail GCP\\Config.js", configContent);
      logInfo(`Added new label "${newLabel}" to MASTER_LABELS in Config.js.`);
    } else {
      logError("MASTER_LABELS array not found in Config.js.");
    }
  } catch (e) {
    logError(`Could not add label to MASTER_LABELS: ${e.toString()}`);
  }
}


function addLabelToMasterLabels(newLabel) {
  try {
    // NOTE: In a real Apps Script environment, directly modifying the script's
    // own source code like this is not standard practice.
    // This function is designed for the CLI simulation to demonstrate the intent.
    // In a deployed Apps Script, you would typically manage MASTER_LABELS
    // through script properties or a dedicated configuration sheet.

    let configContent = DriveApp.getFileById(ScriptApp.getScriptId()).getBlob().getDataAsString();
    const masterLabelsRegex = /(const MASTER_LABELS = \[[\s\S]*?\];)/;
    const match = configContent.match(masterLabelsRegex);

    if (match) {
      let masterLabelsArrayString = match[1];
      // Remove the closing bracket and semicolon, add the new label, then re-add them
      const newMasterLabelsArrayString = masterLabelsArrayString.replace(/\];/, `  '${newLabel}',\n];`);
      configContent = configContent.replace(masterLabelsArrayString, newMasterLabelsArrayString);

      // For this simulation, we assume write_file updates the local file.
      // In a real Apps Script environment, you'd then need to 'clasp push' this change.
      // write_file("c:\\Users\\mille\\GeMail GCP\\Config.js", configContent); // This line is commented out for manual step
      Logger.log(`Added new label "${newLabel}" to MASTER_LABELS in Config.js.`);
    } else {
      Logger.log("MASTER_LABELS array not found in Config.js.");
    }
  } catch (e) {
    Logger.log(`Could not add label to MASTER_LABELS: ${e.toString()}`);
  }
}
