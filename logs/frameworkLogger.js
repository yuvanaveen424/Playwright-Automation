function writeLog(level, message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
}

const logger = {
  info(message) {
    writeLog('info', message);
  },
  warn(message) {
    writeLog('warn', message);
  },
  error(message) {
    writeLog('error', message);
  },
};

module.exports = { logger };
