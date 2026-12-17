// Se carga antes de cada prueba (npm test usa node -r ./test/isolate.js): las materias nuevas que el
// desarrollador crea en la app real (data/subjects_config.json) no cambian lo que esperan las pruebas.
// Las pruebas que necesitan su propio archivo de materias lo definen ellas mismas.
const os = require('os');
const path = require('path');

if (!process.env.SUBJECTS_CONFIG_FILE) {
    process.env.SUBJECTS_CONFIG_FILE = path.join(os.tmpdir(), `medienpass-test-no-subjects-${process.pid}.json`);
}
// Plan de acción: las consultas de un coordinador de prueba anotan su seguimiento; nunca en data/action_plan.json
if (!process.env.ACTION_PLAN_FILE) {
    process.env.ACTION_PLAN_FILE = path.join(os.tmpdir(), `medienpass-test-action-plan-${process.pid}.json`);
}
// Banco de retos: lo editado por los docentes en la app real no cambia lo que esperan las pruebas
if (!process.env.CHALLENGE_BANK_FILE) {
    process.env.CHALLENGE_BANK_FILE = path.join(os.tmpdir(), `medienpass-test-bank-${process.pid}.json`);
}
