import { setServers } from "node:dns"
import app from "./app"
import { connectDB } from "./database"
import { config } from "./config/config.services"

setServers(["8.8.8.8", "8.8.4.4"])


const startServer = async () =>{
    await connectDB()

    app.listen(config.port, config.host, () =>{
        console.log(`Server is running on port ${config.port}`)
    })
}

startServer().catch((error) =>{
    console.error("Failed to start server", error)
    process.exit(1)
})
