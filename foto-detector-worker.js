let detector;

self.addEventListener('message', async ({ data }) => {
  const { id, base, model, bitmap } = data;
  try {
    if (!bitmap) {
      const { FilesetResolver, FaceLandmarker } = await import(base + '/vision_bundle.mjs');
      const fileset = await FilesetResolver.forVisionTasks(base + '/wasm');
      detector = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: model, delegate: 'CPU' },
        runningMode: 'IMAGE', numFaces: 2, outputFaceBlendshapes: true,
        minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5
      });
      self.postMessage({ id });
      return;
    }
    const { faceLandmarks, faceBlendshapes } = detector.detect(bitmap);
    self.postMessage({ id, result: { faceLandmarks, faceBlendshapes } });
  } catch (error) {
    self.postMessage({ id, error: error.message || 'Falha na análise em segundo plano.' });
  } finally {
    bitmap?.close();
  }
});
