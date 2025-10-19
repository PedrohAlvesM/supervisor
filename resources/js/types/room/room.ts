import { z } from 'zod';

export const studentSchema = z.object({
  id: z.string(),
  name: z.string(),
});
const mapStudents = z.map(z.string(), studentSchema);

export const instructorSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const roomStateSchema = z.object({
  id: z.string(),
  status: z.enum(['waiting', 'in_progress', 'finished']),
  students: mapStudents.nullable(),
  instructor: instructorSchema,
  time_limit: z.number(),
});

export type Student = z.infer<typeof studentSchema>;
export type MapStudents = z.infer<typeof mapStudents>;
export type Instructor = z.infer<typeof instructorSchema>;
export type RoomState = z.infer<typeof roomStateSchema>;