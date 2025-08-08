export default () => ({
  IPCConnection: process.env.IPCConnection || 'tcp://*:3005',
  defectClasses: process.env.DEFECT_CLASSES ? process.env.DEFECT_CLASSES.split(',').filter(Boolean).map(Number) : [],
  defectProbabilities: (process.env.DEFECT_PROBABILITIES || '').split(',').filter(Boolean).map(Number),
  HTTPPort: process.env.HTTP_PORT || 80,
});
