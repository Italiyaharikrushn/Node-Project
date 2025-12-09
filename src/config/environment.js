const Joi = require('joi');

const envSchema = Joi.object({
    PORT: Joi.number().default(3000),
    DB_HOST: Joi.string().default('localhost'),
    DB_PORT: Joi.number().default(3306),
    DB_NAME: Joi.string().required(),
    DB_USER: Joi.string().required(),
    DB_PASSWORD: Joi.string().required()
}).unknown();

const { error, value: envVars } = envSchema.validate(process.env);

if(error) {
    throw new Error(`config validation error: ${error.message}`);
}

module.exports = {
    PORT : envVars.PORT,
    DB_HOST : envVars.DB_HOST,
    DB_PORT : envVars.DB_PORT,
    DB_NAME : envVars.DB_NAME,
    DB_USER : envVars.DB_USER,
    DB_PASSWORD : envVars.DB_PASSWORD
}
