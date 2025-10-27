import sql from './db';
export async function getTrainings() {

  const result = await sql`
    SELECT * FROM trainings
  `;
  return result;

}
