import { validateDaily } from './daily-contract.mjs';
import { update, reportError } from './update-core.mjs';

update({
  filename: './daily.json', collection: 'editions', key: 'date',
  validate: validateDaily, usage: 'ai-weekly/update-daily.mjs'
}).catch(reportError);
