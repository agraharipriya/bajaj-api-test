# API Test Suite

Simple API automation tests for Bajaj Health Automation Challenge.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```



## Run Tests

```bash
npm test
```

## Configuration

All configuration is in `.env` file:
- `API_URL` - API endpoint URL
- `ROLL_NUMBER` - Your roll number for the challenge

## Test Coverage

- 7 Positive tests (valid scenarios)
- 4 Missing field tests
- 3 Empty value tests
- 6 Invalid phone number tests
- 5 Invalid email tests
- 2 Duplicate data tests
- 3 Header validation tests

**Total: 30 test cases**

## Postman Testing

Import `Postman_Collection.json` into Postman for manual testing.
See `POSTMAN_GUIDE.md` for details.
