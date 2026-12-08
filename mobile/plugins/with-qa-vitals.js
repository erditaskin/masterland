const { withXcodeProject } = require("expo/config-plugins");

module.exports = function withQAVitals(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;
    const source = "../qa/MasterlandDeviceVitals.m";
    if (!project.hasFile(source)) {
      project.addSourceFile(
        source,
        { target: project.getFirstTarget().uuid },
        project.getFirstProject().firstProject.mainGroup,
      );
    }
    return config;
  });
};
