import connection from '../config/connectDB.js';

// Helper: game type map with round duration in seconds
const gameMap = {
    '1': { name: 'wingo', durationSec: 60 },
    '2': { name: 'wingo3', durationSec: 180 },
    '3': { name: 'wingo5', durationSec: 300 },
    '4': { name: 'wingo10', durationSec: 600 }
};

// ===== Wingo Admin Pages =====
export const wingoPage1 = (req, res) => res.render('manage/index.ejs');
export const wingoPage3 = (req, res) => res.render('manage/a-index-bet/index3.ejs');
export const wingoPage5 = (req, res) => res.render('manage/a-index-bet/index5.ejs');
export const wingoPage10 = (req, res) => res.render('manage/a-index-bet/index10.ejs');

// ===== Admin Auth Middleware (Wingo routes protect karne ke liye) =====
export const middlewareAdminController = async (req, res, next) => {
    const auth = req.cookies.auth;
    if (!auth) return res.redirect('/login');

    try {
        const [rows] = await connection.execute(
            'SELECT `token`, `level`, `status` FROM `users` WHERE `token` = ? AND `veri` = 1',
            [auth]
        );

        if (rows.length > 0 && auth === rows[0].token && rows[0].status === 1) {
            if (rows[0].level === 1) return next();
            return res.redirect('/home');
        }
        return res.redirect('/login');
    } catch (error) {
        console.error(error);
        return res.redirect('/login');
    }
};

// ===== API: Wingo Live Bets & Recent Results =====
// POST /api/wingo/total-join   body: { typeid: "1" | "2" | "3" | "4" }
export const totalJoin = async (req, res) => {
    const auth = req.cookies.auth;
    const { typeid } = req.body;
    const timeNow = Date.now();
    const config = gameMap[String(typeid)];

    if (!config) {
        return res.status(400).json({
            message: 'Invalid typeid (use 1, 2, 3, or 4)',
            status: false,
            timeStamp: timeNow
        });
    }

    try {
        const [rows] = await connection.query(
            'SELECT id FROM users WHERE `token` = ?',
            [auth]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Unauthorized',
                status: false,
                timeStamp: timeNow
            });
        }

        const [wingoall] = await connection.query(
            'SELECT * FROM minutes_1 WHERE game = ? AND status = 0 AND level = 0 ORDER BY id ASC',
            [config.name]
        );
        const [winGo1] = await connection.execute(
            'SELECT * FROM wingo WHERE status = 0 AND game = ? ORDER BY id DESC LIMIT 1',
            [config.name]
        );
        const [winGo10] = await connection.execute(
            'SELECT * FROM wingo WHERE status != 0 AND game = ? ORDER BY id DESC LIMIT 10',
            [config.name]
        );
        const [setting] = await connection.execute('SELECT * FROM admin');

        return res.status(200).json({
            message: 'Success',
            status: true,
            datas: wingoall,
            lotterys: winGo1,
            list_orders: winGo10,
            setting,
            timeStamp: timeNow
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Server error',
            status: false,
            timeStamp: timeNow
        });
    }
};

// ===== API: Wingo Win / Loss Stats =====
// GET /api/wingo/stats
export const wingoStats = async (req, res) => {
    try {
        const [wingoWin] = await connection.query(
            'SELECT COALESCE(SUM(money), 0) AS total FROM minutes_1 WHERE status = 1'
        );
        const [wingoLoss] = await connection.query(
            'SELECT COALESCE(SUM(money), 0) AS total FROM minutes_1 WHERE status = 2'
        );

        return res.status(200).json({
            message: 'Success',
            status: true,
            win: wingoWin[0].total,
            loss: wingoLoss[0].total
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Server error',
            status: false
        });
    }
};

// ===== API: Admin Preview Next Result (10 sec pehle) =====
// POST /api/wingo/admin/preview-result   body: { typeid: "1" | "2" | "3" | "4" }
export const previewNextResult = async (req, res) => {
    const { typeid } = req.body;
    const config = gameMap[String(typeid)];
    const timeNow = Date.now();

    if (!config) {
        return res.status(400).json({
            message: 'Invalid typeid (use 1, 2, 3, or 4)',
            status: false,
            timeStamp: timeNow
        });
    }

    try {
        const [rounds] = await connection.execute(
            'SELECT * FROM wingo WHERE status = 0 AND game = ? ORDER BY id DESC LIMIT 1',
            [config.name]
        );

        if (rounds.length === 0) {
            return res.status(404).json({
                message: 'No active round found',
                status: false,
                timeStamp: timeNow
            });
        }

        const currentRound = rounds[0];
        const roundStart = Number(currentRound.time);
        const roundEnd = roundStart + config.durationSec * 1000;
        const secondsLeft = Math.max(0, Math.ceil((roundEnd - timeNow) / 1000));

        if (secondsLeft > 10) {
            return res.status(200).json({
                message: 'Preview available in last 10 seconds',
                status: true,
                locked: true,
                period: currentRound.period,
                secondsLeft,
                upcomingNumber: null,
                timeStamp: timeNow
            });
        }

        let upcomingNumber = currentRound.amount;
        if (upcomingNumber === null || upcomingNumber === undefined || upcomingNumber === '') {
            upcomingNumber = Math.floor(Math.random() * 10);
            await connection.execute(
                'UPDATE wingo SET amount = ? WHERE id = ?',
                [upcomingNumber, currentRound.id]
            );
        }

        return res.status(200).json({
            message: 'Upcoming result ready',
            status: true,
            locked: false,
            period: currentRound.period,
            game: config.name,
            secondsLeft,
            upcomingNumber: Number(upcomingNumber),
            timeStamp: timeNow
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Server error',
            status: false,
            timeStamp: timeNow
        });
    }
};

// ===== API: Admin Manual Override Next Result =====
// POST /api/wingo/admin/set-result   body: { typeid: "1", number: 7 }
export const setNextResult = async (req, res) => {
    const { typeid, number } = req.body;
    const config = gameMap[String(typeid)];
    const num = Number(number);

    if (!config || !Number.isInteger(num) || num < 0 || num > 9) {
        return res.status(400).json({
            message: 'Valid typeid (1-4) and number (0-9) required',
            status: false
        });
    }

    try {
        const [result] = await connection.execute(
            'UPDATE wingo SET amount = ? WHERE status = 0 AND game = ? ORDER BY id DESC LIMIT 1',
            [num, config.name]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'No active round found to update',
                status: false
            });
        }

        return res.status(200).json({
            message: 'Next result updated successfully',
            status: true,
            game: config.name,
            upcomingNumber: num
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Server error',
            status: false
        });
    }
};
