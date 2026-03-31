// Structured logger utility -- replaces console.log with structured JSON output

type LogLevel = 'info' | 'warn' | 'error';

function emit(level: LogLevel, message: string, data?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...data,
  };
  if (level === 'error') {
    console.error(JSON.stringify(entry)); // eslint-disable-line no-console
  } else if (level === 'warn') {
    console.warn(JSON.stringify(entry)); // eslint-disable-line no-console
  } else {
    console.info(JSON.stringify(entry)); // eslint-disable-line no-console
  }
}

export const log = {
  info: (msg: string, data?: Record<string, unknown>) => emit('info', msg, data),
  warn: (msg: string, data?: Record<string, unknown>) => emit('warn', msg, data),
  error: (msg: string, data?: Record<string, unknown>) => emit('error', msg, data),
};
