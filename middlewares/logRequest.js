// middlewares/logRequest.js
import fs from 'fs';
import path from 'path';

const logPath = path.join(process.cwd(), 'logs', 'app.log');

function logRequest(req, res, next) {
  // Marca de tiempo de inicio: array [segundos, nanosegundos]
  const start = process.hrtime();

  res.on('finish', () => {
    const diff = process.hrtime(start); // [seconds, nanoseconds] desde start
    const durationNs = diff[0] * 1e9 + diff[1]; // duración en nanosegundos

    const log = {
      "@timestamp": new Date().toISOString(),
      "service.name": "charlys-api",
      "http.request.method": req.method,
      "http.response.status_code": res.statusCode,
      "event.duration": durationNs,
      "url.path": req.path,
      "log.level": res.statusCode >= 500 ? "error" : "info",
      "message": "HTTP request handled"
    };

    const line = JSON.stringify(log) + '\n';

    // Escribir al archivo para que Filebeat lo lea
    fs.appendFile(logPath, line, (err) => {
      if (err) {
        console.error('Error escribiendo log:', err);
      }
    });

    // Opcional: Imprimir en consola
    // console.log(line.trim());
  });

  next();
}

export default logRequest;
