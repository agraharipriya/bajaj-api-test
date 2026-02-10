require('dotenv').config();
const axios = require('axios');
const { expect } = require('chai');

const API_URL = process.env.API_URL || 'https://createtestuser.in/automation-campus/disabled/create/user';
const ROLL_NUMBER = process.env.ROLL_NUMBER || '1';

function uniquePhone() {
    return `9${Date.now().toString().slice(-9)}`;
}

function uniqueEmail() {
    return `user${Date.now()}@gmail.com`;
}

async function createUser(firstName, lastName, phone, email, rollNumber = ROLL_NUMBER) {
    try {
        const response = await axios.post(API_URL, {
            firstName,
            lastName,
            phoneNumber: phone,
            emailId: email
        }, {
            headers: {
                'Content-Type': 'application/json',
                'roll-number': rollNumber
            },
            validateStatus: () => true
        });
        return response;
    } catch (error) {
        return error.response || { status: 500 };
    }
}

describe('Create User API Tests', function () {

    describe('Valid User Creation', function () {

        it('TC01_createUser_ValidData', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC02_createUser_UppercaseNames', async function () {
            const response = await createUser('JOHN', 'DOE', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC03_createUser_LowercaseNames', async function () {
            const response = await createUser('john', 'doe', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC04_createUser_PhoneStartsWith8', async function () {
            const response = await createUser('Test', 'User', '8876543210', uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC05_createUser_PhoneStartsWith7', async function () {
            const response = await createUser('Test', 'User', '7876543210', uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC06_createUser_EmailWithDots', async function () {
            const response = await createUser('Test', 'User', uniquePhone(), `test.user${Date.now()}@gmail.com`);
            expect(response.status).to.be.oneOf([200, 201]);
        });

        it('TC07_createUser_DifferentDomain', async function () {
            const response = await createUser('Test', 'User', uniquePhone(), `test${Date.now()}@yahoo.com`);
            expect(response.status).to.be.oneOf([200, 201]);
        });
    });

    describe('Missing Required Fields', function () {

        it('TC08_missingFirstName', async function () {
            const response = await createUser('', 'Sharma', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC09_missingLastName', async function () {
            const response = await createUser('Rahul', '', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC10_missingPhoneNumber', async function () {
            const response = await createUser('Rahul', 'Sharma', '', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC11_missingEmailId', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), '');
            expect(response.status).to.be.oneOf([400, 422]);
        });
    });

    describe('Empty Field Values', function () {

        it('TC12_emptyFirstName', async function () {
            const response = await createUser('', 'Sharma', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC13_emptyPhoneNumber', async function () {
            const response = await createUser('Rahul', 'Sharma', '', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC14_emptyEmailId', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), '');
            expect(response.status).to.be.oneOf([400, 422]);
        });
    });

    describe('Invalid Phone Numbers', function () {

        it('TC15_phone9Digits', async function () {
            const response = await createUser('Rahul', 'Sharma', '987654321', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC16_phone11Digits', async function () {
            const response = await createUser('Rahul', 'Sharma', '98765432101', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC17_phoneWithLetters', async function () {
            const response = await createUser('Rahul', 'Sharma', '987654321A', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC18_phoneStartsWith0', async function () {
            const response = await createUser('Rahul', 'Sharma', '0876543210', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC19_phoneStartsWith5', async function () {
            const response = await createUser('Rahul', 'Sharma', '5876543210', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC20_phoneWithSpaces', async function () {
            const response = await createUser('Rahul', 'Sharma', '987 654 3210', uniqueEmail());
            expect(response.status).to.be.oneOf([400, 422]);
        });
    });

    describe('Invalid Email Formats', function () {

        it('TC21_emailMissingAt', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), 'testgmail.com');
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC22_emailMissingDomain', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), 'test@');
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC23_emailMissingUsername', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), '@gmail.com');
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC24_emailWithSpaces', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), 'test user@gmail.com');
            expect(response.status).to.be.oneOf([400, 422]);
        });

        it('TC25_emailMissingTLD', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), 'test@gmail');
            expect(response.status).to.be.oneOf([400, 422]);
        });
    });

    describe('Duplicate Data', function () {

        it('TC26_duplicatePhone', async function () {
            const phone = uniquePhone();
            await createUser('A', 'B', phone, uniqueEmail());
            const response = await createUser('C', 'D', phone, uniqueEmail());
            expect(response.status).to.be.oneOf([400, 409, 422]);
        });

        it('TC27_duplicateEmail', async function () {
            const email = uniqueEmail();
            await createUser('A', 'B', uniquePhone(), email);
            const response = await createUser('C', 'D', uniquePhone(), email);
            expect(response.status).to.be.oneOf([400, 409, 422]);
        });
    });

    describe('Header Validation', function () {

        it('TC28_missingRollNumber', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), uniqueEmail(), undefined);
            expect(response.status).to.be.oneOf([400, 401, 403]);
        });

        it('TC29_emptyRollNumber', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), uniqueEmail(), '');
            expect(response.status).to.be.oneOf([400, 401, 403]);
        });

        it('TC30_validRollNumber', async function () {
            const response = await createUser('Rahul', 'Sharma', uniquePhone(), uniqueEmail());
            expect(response.status).to.be.oneOf([200, 201]);
        });
    });
});
