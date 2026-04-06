const { createRecord, getRecords, getRecordById, updateRecord, deleteRecord } = require('../services/recordService');
const { createRecordSchema, updateRecordSchema } = require('../validations/records');

const create = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = createRecordSchema.parse(req.body);
    const record = await createRecord(amount, type, category, date, notes, req.user.id);
    res.status(201).json({
      success: true,
      message: 'Record created successfully',
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAll = async (req, res) => {
  try {
    const filters = req.query;
    const result = await getRecords(filters);
    res.json({
      success: true,
      data: result.records,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch records',
    });
  }
};

const getById = async (req, res) => {
  try {
    const record = await getRecordById(req.params.id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }
    res.json({
      success: true,
      data: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch record',
    });
  }
};

const update = async (req, res) => {
  try {
    const data = updateRecordSchema.parse(req.body);
    const record = await updateRecord(req.params.id, data);
    res.json({
      success: true,
      message: 'Record updated successfully',
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const remove = async (req, res) => {
  try {
    await deleteRecord(req.params.id);
    res.json({
      success: true,
      message: 'Record deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete record',
    });
  }
};

module.exports = { create, getAll, getById, update, remove };