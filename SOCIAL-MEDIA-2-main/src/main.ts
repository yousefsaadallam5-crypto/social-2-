import app from "./app";
import { connectDB } from "./database";
import { config } from "./config/config.services";

const startServer = async () => {
    app.listen(config.port, config.host, () => {
        console.log(`Server is running on port ${config.port}`);
    });

    connectDB().catch(() => undefined);
};

startServer();