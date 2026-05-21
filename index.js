import app from "./app.js";
import { config } from "./lib/config.js";

const PORT = config.server.port;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
