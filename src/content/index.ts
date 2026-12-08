import unitJson from './unit.json';
import sourceJson from './source.json';
import { unitSchema, validateModule, type ModuleResult } from './schema';

/** Der gesamte Inhalt wird beim Start geprüft; Fehler in Seitenrahmen oder Texten sind fatal. */
export const unit = unitSchema.parse(unitJson);

/** Originalzeilen der Quelle (Index 0 = Zeile 1). */
export const sourceLines: string[] = sourceJson.lines;

export const texts: Record<string, string> = unit.texts;
export const page = unit.page;
export const annotations = unit.annotations;

export function validateModules(raw: unknown[], t: Record<string, string> = texts): ModuleResult[] {
  return raw.map((m, i) => validateModule(m, i, t, sourceLines));
}

export const modules: ModuleResult[] = validateModules(unit.modules);
