import SavedItem from "../models/SavedItem.js";

export async function listSaved(req, res, next) {
  try {
    const { kind } = req.query;
    const filter = { owner: req.user._id };
    if (kind) filter.kind = kind;
    const items = await SavedItem.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ items: items.map((item) => ({ id: item._id, kind: item.kind, payload: item.payload, savedAt: item.createdAt })) });
  } catch (error) { next(error); }
}

export async function saveItem(req, res, next) {
  try {
    if (!["question-set", "answer"].includes(req.body.kind)) return res.status(400).json({ message: "Invalid saved item type." });
    if (!req.body.payload) return res.status(400).json({ message: "Saved item data is required." });
    const item = await SavedItem.create({ owner: req.user._id, kind: req.body.kind, payload: req.body.payload });
    res.status(201).json({ item: { id: item._id, kind: item.kind, payload: item.payload, savedAt: item.createdAt } });
  } catch (error) { next(error); }
}

export async function deleteSaved(req, res, next) {
  try {
    const item = await SavedItem.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Saved item not found." });
    res.status(204).end();
  } catch (error) { next(error); }
}
