// Existing npm test discovers lib/__tests__/*.test.mts. Keep nested practice
// regressions in that suite without changing package.json or dependencies.
import '../practice/__tests__/access.test.mts'
import '../practice/__tests__/routes.synthetic.test.mts'
