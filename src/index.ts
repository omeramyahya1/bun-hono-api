import { Hono } from 'hono'
import authorRoutes from './routes/author.ts'

const app = new Hono()

app.route("/authors", authorRoutes)

export default app
