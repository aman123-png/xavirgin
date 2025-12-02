require('dotenv').config();
const app = require('./src/app');
const port = process.env.PORT || 6050;

app.listen(port, () => {
    console.log(`${process.env.APP_NAME} running on port ${port}`);
});
