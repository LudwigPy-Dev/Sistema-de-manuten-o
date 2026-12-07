import express from "express"
import cors from "cors"
import chamados from './routes/chamados.js'
import equipamentos from "./routes/equipamentos.js"
import manutencoes from './routes/manutencoes.js';

const app = express()
app.use(express.json())
app.use(cors())
app.use("/api/chamados", chamados)
app.use("/api/Equipamentos", equipamentos)
app.use('/api/manutencoes', manutencoes);
app.listen(3000, () => {
    console.log('servidor rodando!!!')
})