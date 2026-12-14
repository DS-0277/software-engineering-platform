/*
 * The AI Engineering final exam (grows as chapters are added; chapters 1 and 2 so far).
 */
window.FINAL_QUIZ = {
  title: 'Final exam',
  summary: 'Questions from every chapter, mixing ideas, scenarios and numbers. You need 70% to pass, and you can retake it as often as you like.',
  questions: [
    // Chapter 1: Foundations
    { q: 'What does an AI engineer mostly build?', options: ['New foundation models from scratch', 'Products on top of existing models: prompts, context, tools, checks and evaluation', 'GPU hardware', 'Only chatbots'], answer: 1, explain: 'Most work happens in the application layer.' },
    { q: 'Why can\'t a normal unit test fully check an LLM feature?', options: ['Outputs vary and quality is a matter of degree, so you need evaluation sets and scoring', 'LLMs cannot be called from tests', 'Tests are too slow', 'They can; nothing changes'], answer: 0, explain: 'Non-determinism and fuzzy quality call for evals.' },
    { q: 'A support bot answered from last year\'s policy, with a valid citation. Where is the fix?', options: ['A bigger model', 'Higher temperature', 'A longer system prompt', 'Context assembly: re-index documents when policies change'], answer: 3, explain: 'The model faithfully used stale context.' },
    { q: 'Which task is the worst fit for an LLM?', options: ['Routing support emails', 'Summarising notes for a person to check', 'Calculating payroll tax', 'Tagging photos'], answer: 2, explain: 'Exact rules belong in code.' },
    { q: '"Assist" mode means…', options: ['The model acts alone', 'The model drafts, a person decides', 'No model is used', 'The model trains on users'], answer: 1, explain: 'A safe default when mistakes are costly.' },
    { q: 'How should you choose between models?', options: ['Test candidates on your own task and pick the cheapest that meets the bar', 'Always the biggest', 'The top of a public leaderboard', 'The newest one'], answer: 0, explain: 'Your eval set beats general benchmarks.' },
    { q: 'A model costs $1 per million input tokens and $5 per million output. 2,000 in + 500 out per call costs…', options: ['$0.045', '$0.45', '$0.0007', '$0.0045'], answer: 3, explain: '0.002 + 0.0025 = $0.0045.' },
    { q: 'A user feels a chat reply is slow. Which change helps the feeling most?', options: ['A larger context', 'More output tokens', 'Streaming the answer as it is generated', 'A slower, bigger model'], answer: 2, explain: 'Time to first token is what users notice.' },
    { q: 'Total response time is roughly…', options: ['Input tokens × price', 'Time to first token + output tokens ÷ tokens per second', 'Context window ÷ speed', 'Always one second'], answer: 1, explain: 'Writing the answer usually dominates.' },
    { q: 'Prompt caching mainly reduces…', options: ['Cost and latency of a repeated prompt prefix', 'Hallucinations', 'Output length', 'Training time'], answer: 0, explain: 'Re-used prefixes are cheaper and faster.' },
    // Chapter 2: How LLMs Work
    { q: 'Models read text as…', options: ['Letters', 'Whole sentences', 'Images of the text', 'Tokens: pieces of words mapped to ids'], answer: 3, explain: 'A tokenizer splits text into known pieces.' },
    { q: 'Byte-pair encoding builds its vocabulary by…', options: ['Taking a dictionary', 'Random splitting', 'Repeatedly merging the most frequent neighbouring pair', 'Counting letters only'], answer: 2, explain: 'Frequent pieces become single tokens.' },
    { q: 'The same sentence in another language often costs…', options: ['Exactly the same', 'More tokens, so more money and less room', 'Fewer tokens always', 'Nothing'], answer: 1, explain: 'Tokenizers favour their training languages.' },
    { q: 'Why do models struggle to count letters in a word?', options: ['They see tokens, not individual letters', 'They are bad at English', 'The temperature is too low', 'Counting is forbidden'], answer: 0, explain: '"strawberry" may be one or two tokens.' },
    { q: 'Cosine similarity measures…', options: ['How long a vector is', 'How many tokens a text has', 'Price per token', 'How closely two vectors point the same way'], answer: 3, explain: '1 = same direction, 0 = unrelated.' },
    { q: 'Embeddings are most useful in products for…', options: ['Generating long answers', 'Counting tokens', 'Finding text by meaning (semantic search)', 'Encrypting data'], answer: 2, explain: 'Similar meanings land near each other.' },
    { q: 'In attention, each token\'s query is compared with…', options: ['Only the first token', 'Every allowed token\'s key', 'The vocabulary', 'The output layer'], answer: 1, explain: 'Scores decide how much of each value to mix in.' },
    { q: 'Why does doubling the prompt length more than double attention work?', options: ['Every token attends to every earlier token, so work grows with length squared', 'Tokens get longer', 'The model reloads', 'It does not'], answer: 0, explain: 'n tokens → about n² comparisons.' },
    { q: 'A base model, straight after pretraining…', options: ['Is a polished assistant', 'Knows events after its cutoff', 'Cannot write code', 'Continues text but does not reliably follow instructions'], answer: 3, explain: 'Instruction and preference tuning add that.' },
    { q: 'A model doesn\'t know about a product launched last month. Why?', options: ['It is broken', 'Temperature is 0', 'Its training cutoff is earlier; it must be told in the prompt', 'It is too small'], answer: 2, explain: 'Weights are frozen after training.' },
    { q: 'Temperature 0 means…', options: ['Random output', 'Always pick the most likely token (greedy)', 'No output', 'Shorter answers'], answer: 1, explain: 'Good for repeatable, factual tasks.' },
    { q: 'Top-p of 0.9 keeps…', options: ['The smallest set of top tokens whose probabilities add up to 90%', 'The top 9 tokens', '90% of the vocabulary', 'Only tokens above 90%'], answer: 0, explain: 'Nucleus sampling cuts the long tail.' },
    { q: 'A request\'s input is 7,900 tokens in an 8,000-token window. The problem?', options: ['None', 'The input is too short', 'The model will run faster', 'Only 100 tokens are left for the answer'], answer: 3, explain: 'Input and output share the window.' },
    { q: 'Which best reduces hallucination when answering about company policy?', options: ['Raise temperature', 'Ask the model to be careful', 'Retrieve the policy, answer only from it, verify citations, allow "I don\'t know"', 'Use a longer context window'], answer: 2, explain: 'Ground, permit abstaining, and check.' },
    { q: '"Lost in the middle" suggests you should…', options: ['Always fill the window', 'Put key information near the start or end, and send less irrelevant text', 'Repeat the question 10 times', 'Use smaller tokens'], answer: 1, explain: 'Long context is not perfect memory.' }
  ]
};
