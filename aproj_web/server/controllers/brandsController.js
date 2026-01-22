/**
 * Контроллер для марок автомобилей
 */

const brandsService = require('../services/brandsService');
const { successResponse } = require('../utils/helpers');

/**
 * GET /api/brands - Получить все марки
 */
async function getAll(req, res, next) {
    try {
        const brands = await brandsService.getAllBrands();
        res.json(successResponse(brands));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/brands/:id - Получить марку по ID
 */
async function getById(req, res, next) {
    try {
        const brand = await brandsService.getBrandById(parseInt(req.params.id, 10));
        res.json(successResponse(brand));
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/brands - Создать новую марку
 */
async function create(req, res, next) {
    try {
        const brand = await brandsService.createBrand(req.body.name);
        res.status(201).json(successResponse(brand, 'Марка успешно создана'));
    } catch (error) {
        next(error);
    }
}

/**
 * PUT /api/brands/:id - Обновить марку
 */
async function update(req, res, next) {
    try {
        const brand = await brandsService.updateBrand(
            parseInt(req.params.id, 10),
            req.body.name
        );
        res.json(successResponse(brand, 'Марка успешно обновлена'));
    } catch (error) {
        next(error);
    }
}

/**
 * DELETE /api/brands/:id - Удалить марку
 */
async function remove(req, res, next) {
    try {
        const brand = await brandsService.deleteBrand(parseInt(req.params.id, 10));
        res.json(successResponse(brand, 'Марка успешно удалена'));
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
