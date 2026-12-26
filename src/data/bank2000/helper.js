export const mkQ = (id, topic, difficulty, companies, question, shortAnswer, followUp) => ({
  id,
  topic,
  difficulty,
  companies,
  source: 'Global Interview Reference Bank',
  question,
  shortAnswer,
  followUp,
});
