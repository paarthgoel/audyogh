
const QueriesModel = require('../models/QueriesModel');

// create a new query
exports.createQuery = async(req, res) => {
    const { name, phone, email, message, page, type } = req.body;
    try {
        // create a new query
        const query = new QueriesModel({
            name,
            phone,
            email,
            message,
            page,
            type
        });

        // save the query
        const savedQuery = await query.save();
        res.status(201).json({ message: 'Query created successfully', query: savedQuery });
    } catch (error) {
        res.status(500).json({ error: 'Error creating query', details: error.message });
    }
}

// get all queries
exports.getAllQueries = async(req, res) => {
    try {
        const queries = await QueriesModel.find();
        res.status(200).json({ queries });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
}


// get a query by ID
exports.getQueryById = async(req, res) => {
    const { id } = req.params;

    try {
        const query = await QueriesModel.findById(id);
        if (!query) {
            return res.status(404).json({ error: 'Query not found' });
        }

        res.status(200).json({ query });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
}


// update status of a query by ID
exports.updateQueryStatus = async(req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const query = await QueriesModel.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!query) {
            return res.status(404).json({ error: 'Query not found' });
        }

        res.status(200).json({ message: 'Query status updated successfully', query });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
}

// delete a query by ID
exports.deleteQuery = async(req, res) => {
    const { id } = req.params;

    try {
        const query = await QueriesModel.findByIdAndDelete(id);
        if (!query) {
            return res.status(404).json({ error: 'Query not found' });
        }

        res.status(200).json({ message: 'Query deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
}

