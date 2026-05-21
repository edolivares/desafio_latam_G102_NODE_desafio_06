export const loggerMiddleware = (req, res, next) => {
  const method = req.method;
  const url = req.originalUrl || req.url;
  const timestamp = new Date().toISOString();

  console.log(`[REPORT] Request received at ${timestamp}`);
  console.log(`- Method: ${method}`);
  console.log(`- Route: ${url}`);
  if (req.query && Object.keys(req.query).length > 0) {
    console.log(`- Query Params: ${JSON.stringify(req.query)}`);
  }
  if (req.body && Object.keys(req.body).length > 0) {
    const bodyLog = { ...req.body };
    if (bodyLog.password) bodyLog.password = "***";
    console.log(`- Body: ${JSON.stringify(bodyLog)}`);
  }
  console.log("-----------------------------------------");

  next();
};
