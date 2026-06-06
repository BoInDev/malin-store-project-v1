import { Settings } from "../models/index.js";

export const getSettings = async () => {
  let settings = await Settings.findByPk(1);
  if (!settings) {
    settings = await Settings.create({ id: 1, vat_enabled: 1, vat_inclusive: 0 });
  }
  return settings;
};

export const updateSettings = async (data, updatedBy) => {
  const settings = await getSettings();
  await settings.update({
    ...data,
    updated_at: new Date(),
    updated_by: updatedBy || null,
  });
  return settings;
};
