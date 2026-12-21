import express, { Request, Response, NextFunction } from "express"
import path from "node:path"
import cors from "cors"
import helmet from "helmet"
import { rateLimit } from "express-rate-limit"
import { authRoutes } from "../module/auth"
import { userRoutes } from "../module/user"
import { storageRouter } from "../module/storage"
import { errorHandler } from "../common/middleware"

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100
}))
app.use("/uploads", express.static(path.resolve("./uploads")))

app.get("/", (req: Request, res: Response, next: NextFunction) =>{
    res.status(200).json({
        message: "hello"
    })
})

app.use("/api/v1/auth", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20
}), authRoutes)
app.use("/api/v1/users", userRoutes)
app.use("/api/v1/storage", storageRouter)
app.use(errorHandler)

export default app