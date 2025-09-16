const Event = require('../models/Event');

// exports.createEvent = async (req, res, next) => {
//   try {
//     console.log('req.user:', req.user);
//     console.log('req.body:', req.body);
//     console.log('req.file:', req.file);

//     const organizer_id = req.user.id;
//     const { title, description, category, location, start_time, end_time } = req.body;
//     const banner_image = req.file ? `/uploads/${req.file.filename}` : null;

//     const event = await Event.create({
//       title,
//       description,
//       category,
//       location,
//       start_time,
//       end_time,
//       banner_image,
//       organizer_id
//     });

//     res.status(201).json(event);
//   } catch (err) {
//     console.error(err);
//     next(err);
//   }
// };


exports.listEvents = async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (q) filter.title = { $regex: q, $options: 'i' };
    const events = await Event.find(filter).sort({ start_time: 1 }).lean();
    res.json(events);
  } catch (err) {
    next(err);
  }
};

exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ message: 'Not found' });
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// exports.updateEvent = async (req, res, next) => {
//   try {
//     const update = { ...req.body };
//     if (req.file) update.banner_image = `/uploads/${req.file.filename}`;
//     const event = await Event.findOneAndUpdate({ _id: req.params.id, organizer_id: req.user.id }, update, { new: true });
//     if (!event) return res.status(404).json({ message: 'Not found or not owner' });
//     res.json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// exports.deleteEvent = async (req, res, next) => {
//   try {
//     const event = await Event.findOneAndDelete({ _id: req.params.id, organizer_id: req.user.id });
//     if (!event) return res.status(404).json({ message: 'Not found or not owner' });
//     res.json({ message: 'Deleted' });
//   } catch (err) {
//     next(err);
//   }
// };
