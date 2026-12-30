import mongoose, { Schema, Model, SchemaDefinition, InferSchemaType } from 'mongoose';

export const ref = (model: string, required = true) => ({ type: Schema.Types.ObjectId, ref: model, required });
export const text = (max = 200, required = true) => ({ type: String, required, trim: true, maxlength: max });
export const oneOf = <T extends string>(values: readonly T[], fallback?: T) =>
  ({ type: String, enum: values, required: true as const, ...(fallback && { default: fallback }) });
export const schema = <D extends SchemaDefinition>(fields: D) => new Schema(fields, { timestamps: true });
// While developing, the old copy of a model is dropped, so that new fields work without restarting the server.
// In production the existing model is reused.
export const model = <S extends Schema>(name: string, s: S) => {
  if (process.env.NODE_ENV !== 'production') delete (mongoose.models as Record<string, unknown>)[name];
  return (mongoose.models[name] || mongoose.model(name, s)) as Model<InferSchemaType<S>>;
};
