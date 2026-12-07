import mysql2 from 'mysql2/promise.js'

export const db = mysql2.createPool({
    host: 'localhost',
    user: 'root',
    password: 'nKFp4[O1W?[#HWpY!?ok',
    database: 'sistema_man',
    waitForConnections: true,
    connectionLimit: 10
})
