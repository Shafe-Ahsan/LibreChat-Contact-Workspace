const { removeNullishValues } = require('librechat-data-provider');
const generateArtifactsPrompt = require('~/app/clients/prompts/artifacts');
const { getAssistant } = require('~/models');
const Contact = require('~/models/Contact');

const buildOptions = async (endpoint, parsedBody) => {
  const {
    promptPrefix,
    assistant_id,
    iconURL,
    greeting,
    spec,
    artifacts,
    messages,
    ...modelOptions
  } = parsedBody;

  let latestUserMessage = '';

  try {
    if (messages && Array.isArray(messages)) {
      const userMessages = messages.filter((m) => m.role === 'user');

      if (userMessages.length > 0) {
        latestUserMessage = userMessages[userMessages.length - 1].content || '';
      }
    }
  } catch (err) {
    console.error(err);
  }

  let contactContext = '';

  try {
    if (latestUserMessage) {
      const contacts = await Contact.find({
        $or: [
          { name: { $regex: latestUserMessage, $options: 'i' } },
          { company: { $regex: latestUserMessage, $options: 'i' } },
          { role: { $regex: latestUserMessage, $options: 'i' } },
          { notes: { $regex: latestUserMessage, $options: 'i' } },
        ],
      }).limit(10);

      console.log('FOUND CONTACTS:', contacts.length);

      if (contacts.length > 0) {
        contactContext =
          '\n\nUse this contact database information to answer:\n\n' +
          contacts
            .map(
              (c) => `
Name: ${c.name}
Company: ${c.company}
Role: ${c.role}
Email: ${c.email}
Notes: ${c.notes}
Attributes: ${JSON.stringify(c.attributes)}
`,
            )
            .join('\n');
      }
    }
  } catch (err) {
    console.error('CONTACT ERROR:', err);
  }

  const endpointOption = removeNullishValues({
    endpoint,
    promptPrefix: (promptPrefix || '') + contactContext,
    assistant_id,
    iconURL,
    greeting,
    spec,
    modelOptions,
  });

  if (assistant_id) {
    const assistantDoc = await getAssistant({ assistant_id });

    if (assistantDoc) {
      endpointOption.assistant = {
        append_current_datetime: assistantDoc.append_current_datetime,
        assistant_id: assistantDoc.assistant_id,
        conversation_starters: assistantDoc.conversation_starters,
        createdAt: assistantDoc.createdAt,
        updatedAt: assistantDoc.updatedAt,
      };
    }
  }

  if (typeof artifacts === 'string') {
    endpointOption.artifactsPrompt = generateArtifactsPrompt({
      endpoint,
      artifacts,
    });
  }

  return endpointOption;
};

module.exports = buildOptions;