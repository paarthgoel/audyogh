const ResellProperty = require("../models/ResellPropertyModel");
const IndustrialPark = require("../models/PropertyModel");
// Create a new resell property
exports.createResellProperty = async (req, res) => {
    const user = req.user;
    const role = user?.role;
    const { industrialPark } = req.body;
    try {

        if (industrialPark) {
            // Validate the industrial park
            const park = await IndustrialPark.findById(industrialPark);
            if (!park) {
                return res.status(400).json({ error: "Invalid industrial park" });
            }
        }

        // generate slug from title and check if it already exists. If it does, add a number to the end
        let slug = req.body.title.toLowerCase().replace(/ /g, "-");
        let slugExists = await ResellProperty.findOne({ slug });
        if (slugExists) {
            slug += "-" + Math.floor(Math.random() * 1000);
        }
        req.body.slug = slug;
        const resellProperty = new ResellProperty({
            agent_id: user.id,
            ...req.body,
            isApproved: role === "admin" ? true : false
        });

        const savedResellProperty = await resellProperty.save();
        return res
            .status(201)
            .json({ message: "Resell Property created successfully", resellProperty: savedResellProperty });
    } catch (error) {
        res
            .status(500)
            .json({ error: "Error creating resell property", details: error.message });
    }
};

// Get a resell property by slug
exports.getResellPropertyBySlug = async (req, res) => {
    const { slug } = req.params;

    try {
        const resellProperty = await ResellProperty.findOne({ slug }).populate("industrialPark").populate("agent_id").populate("amenities");
        if (!resellProperty) {
            return res.status(404).json({ error: "Resell Property not found" });
        }
        return res.status(200).json({ resellProperty });
    } catch (error) {
        res.status(500).json({ error: "Error fetching resell property", details: error.message });
    }
}


// Get all resell properties and filter by query
exports.getAllResellProperties = async (req, res) => {
    try {
        const { page = 1, limit = 12, ...filterQueries } = req.query;
        let query = {};
        for (let key in filterQueries) {
            if (filterQueries[key]) {
                // for array values
                if (Array.isArray(filterQueries[key])) {
                    // case insensitive search
                    query[key] = { $in: filterQueries[key].map(item => new RegExp(item, "i")) };
                }
                else {
                    query[key] = filterQueries[key];
                }
            }
        }
        console.log(query);
        const resellProperties = await ResellProperty.find({...query, isApproved: true}).populate("industrialPark").populate("agent_id").populate("amenities");
        return res.status(200).json({ resellProperties });
    } catch (error) {
        res.status(500).json({ error: "Error fetching resell properties", details: error.message });
    }
}

// Update a resell property by agent or admin only
exports.updateResellProperty = async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
        const resellProperty = await ResellProperty.findById(id);
        if (!resellProperty) {
            return res.status(404).json({ error: "Resell Property not found" });
        }

        if (resellProperty.agent_id.toString() !== user.id.toString() && !(user?.role === "admin")) {
            return res.status(401).json({ error: "You are not authorized to update this property" });
        }
        if (resellProperty.isApproved && user?.role !== "admin") {
            return res.status(401).json({ error: "Please contact admin to update this property" });
        }

        const updatedResellProperty = await ResellProperty.findByIdAndUpdate(id, req.body, { new: true });
        return res.status(200).json({ message: "Resell Property updated successfully", resellProperty: updatedResellProperty });
    } catch (error) {
        res.status(500).json({ error: "Error updating resell property", details: error.message });
    }
}

// Delete a resell property by agent or admin only
exports.deleteResellProperty = async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
        const resellProperty = await ResellProperty.findById(id);
        if (!resellProperty) {
            return res.status(404).json({ error: "Resell Property not found" });
        }

        if (resellProperty.agent_id.toString() !== user.id.toString() && !(user?.role === "admin")) {
            return res.status(401).json({ error: "You are not authorized to delete this resell property" });
        }

        await ResellProperty.findByIdAndDelete(id);
        return res.status(200).json({ message: "Resell Property deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error deleting resell property", details: error.message });
    }
}

// Get all resell properties by agent
exports.getResellPropertiesByAgent = async (req, res) => {
    const user = req.user;

    let query = {}

    if (user?.role !== "admin") {
        query = { agent_id: user.id }
    }


    try {
        const resellProperties = await ResellProperty.find(query).populate("industrialPark").populate("agent_id").populate("amenities");
        return res.status(200).json({ resellProperties });
    } catch (error) {
        res.status(500).json({ error: "Error fetching resell properties", details: error.message });
    }
}

// get all unapproved resell properties
exports.getUnapprovedResellProperties = async (req, res) => {
    try {
        const resellProperties = await ResellProperty.find({ isApproved: false }).populate("industrialPark").populate("agent_id").populate("amenities");
        return res.status(200).json({ resellProperties });
    } catch (error) {
        res.status(500).json({ error: "Error fetching resell properties", details: error.message });
    }
}

// approve a resell property
exports.approveResellProperty = async (req, res) => {
    const { id } = req.params;
    try {
        const resellProperty = await ResellProperty.findByIdAndUpdate(id, { isApproved: true }, { new: true });
        return res.status(200).json({ message: "Resell Property approved successfully", resellProperty });
    } catch (error) {
        res.status(500).json({ error: "Error approving resell property", details: error.message });
    }
}




