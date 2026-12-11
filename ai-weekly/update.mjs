import { validate } from './contract.mjs';
import { update, reportError } from './update-core.mjs';

update({
  filename: './issues.json', collection: 'issues', key: 'end',
  validate, usage: 'ai-weekly/update.mjs'
}).catch(reportError);
