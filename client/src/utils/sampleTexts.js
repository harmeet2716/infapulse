export const SAMPLE_TEXTS = [
  {
    id: 'detector-overview',
    title: 'AI-Text Detection Overview (Turnitin / GPTZero)',
    tone: 'academic',
    text: `Detection tools flag AI-written content by learning statistical writing patterns. Turnitin focuses on academic submissions and highlights text likely from LLMs (including AI-paraphrased phrases). Its AI score is separate from plagiarism/similarity; for instance, citations and reference lists aren't part of "qualifying text". Turnitin requires ≥300 words of prose and ignores lists or code. Grammarly's AI detector targets any writing. It uses a proprietary ML classifier trained on hundreds of thousands of human vs AI texts. The model looks for telltale signs – for example, AI text tends to have low perplexity (very predictable phrasing) and low burstiness (uniform sentence length). GPTZero classifies each sentence as AI, Human, or Mixed, along with confidence scores.`
  },
  {
    id: 'business',
    title: 'Business & Tech Proposal',
    tone: 'professional',
    text: `In today's fast-paced digital landscape, the utilization of cloud architecture plays a pivotal role in operational efficiency. Furthermore, it is crucial to remember that cross-functional synergy serves as a testament to organizational agility. Delving into modern data pipelines, we observe a rich tapestry of microservices that empower stakeholders to achieve optimal throughput. Moreover, in order to streamline deployment cycles, automated regression suites must be implemented without delay. In conclusion, embracing these methodologies is vital for fostering enterprise resilience.`
  },
  {
    id: 'academic',
    title: 'Academic Research Draft',
    tone: 'academic',
    text: `Recent advancements in transformer-based architectures [1] have demonstrated remarkable proficiency across natural language processing benchmarks. It is worth noting that attention mechanisms (Vaswani et al., 2017) facilitate long-range context preservation without recurrent dependencies. Additionally, empirical evaluations indicate a statistically significant gain of 14.2% in accuracy across heterogeneous datasets. Nevertheless, computational overhead remains a non-trivial impediment. In order to mitigate memory footprints, 4-bit quantization techniques must be systematically evaluated.`
  },
  {
    id: 'casual',
    title: 'Productivity Blog Post',
    tone: 'conversational',
    text: `It is important to remember that morning routines play a pivotal role in unlocking your full human potential. Furthermore, waking up at 5:00 AM serves as a testament to personal discipline. When you delve into your daily priorities before the world awakens, you create a rich tapestry of focus and mindfulness. Additionally, drinking 500ml of lemon water kickstarts your metabolism. At the end of the day, consistent habits are the beacon that will guide you toward your dreams.`
  }
];
