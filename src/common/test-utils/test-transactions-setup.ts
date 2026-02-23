import { initializeTransactionalContext } from 'typeorm-transactional';

global.beforeAll(() => {
  initializeTransactionalContext();
});
