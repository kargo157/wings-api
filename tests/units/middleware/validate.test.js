const validate = require('../../../middleware/validate');
const Joi = require('joi');
const ApiError = require('../../../utils/ApiError');

describe('Validate Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            body: {}
        };
        mockRes = {};
        mockNext = jest.fn();
    });

    it('should call next() if validation passes', () => {
        const schema = {
            body: Joi.object().keys({
                name: Joi.string().required()
            })
        };
        mockReq.body = { name: 'Test' };
        
        validate(schema)(mockReq, mockRes, mockNext);
        
        expect(mockNext).toHaveBeenCalledWith();
        expect(mockReq.body.name).toBe('Test');
    });

    it('should throw ApiError if validation fails', () => {
        const schema = {
            body: Joi.object().keys({
                name: Joi.string().required()
            })
        };
        mockReq.body = {}; // Missing name
        
        validate(schema)(mockReq, mockRes, mockNext);
        
        expect(mockNext).toHaveBeenCalledWith(expect.any(ApiError));
        const error = mockNext.mock.calls[0][0];
        expect(error.statusCode).toBe(400);
    });

    it('should assign validated values to req.body', () => {
        const schema = {
            body: Joi.object().keys({
                name: Joi.string().trim().required()
            })
        };
        mockReq.body = { name: '  Test  ' };
        
        validate(schema)(mockReq, mockRes, mockNext);
        
        expect(mockNext).toHaveBeenCalledWith();
        expect(mockReq.body.name).toBe('Test'); // Trimmed
    });
});
