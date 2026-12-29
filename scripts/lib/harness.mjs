/** Minimal pass/fail reporter shared by Node verification scripts. */
export function createHarness() {
  let fail = 0;
  const ok = (msg) => {
    console.log(`  ok    ${msg}`);
  };
  const bad = (msg) => {
    console.log(`  FAIL  ${msg}`);
    fail += 1;
  };
  const check = (cond, msg) => (cond ? ok(msg) : bad(msg));
  return {
    ok,
    bad,
    check,
    get fail() {
      return fail;
    },
  };
}
