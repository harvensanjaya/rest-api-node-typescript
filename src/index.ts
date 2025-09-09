import express, {Application, Request, Response, NextFunction} from "express"

const app: Application = express()
const port: Number = 3000

app.use("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).send({status: "200"})
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})