const express = require('express');
const router = express.Router();
const projectService = require('../services/project');
const ResponseUtil = require('../utils/response');
const GanttCardBuilder = require('../cards/gantt-card');

router.get('/projects', (req, res) => {
  try {
    const projects = projectService.getAllProjects();
    res.json(ResponseUtil.success(projects));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId', (req, res) => {
  try {
    const project = projectService.getProject(req.params.projectId);
    if (project) {
      res.json(ResponseUtil.success(project));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects', (req, res) => {
  try {
    const project = projectService.createProject(req.body);
    res.json(ResponseUtil.success(project, '项目创建成功'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/projects/:projectId', (req, res) => {
  try {
    const project = projectService.updateProject(req.params.projectId, req.body);
    if (project) {
      res.json(ResponseUtil.success(project, '项目更新成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/projects/:projectId', (req, res) => {
  try {
    const result = projectService.deleteProject(req.params.projectId);
    if (result) {
      res.json(ResponseUtil.success(null, '项目删除成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId/gantt', (req, res) => {
  try {
    const ganttData = projectService.getGanttData(req.params.projectId);
    if (ganttData) {
      res.json(ResponseUtil.success(ganttData));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId/card', (req, res) => {
  try {
    const project = projectService.getProject(req.params.projectId);
    if (project) {
      const card = GanttCardBuilder.buildGanttCard(project);
      res.json(ResponseUtil.success(card));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/phases', (req, res) => {
  try {
    const phase = projectService.addPhase(req.params.projectId, req.body);
    if (phase) {
      res.json(ResponseUtil.success(phase, '阶段添加成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/projects/:projectId/phases/:phaseId', (req, res) => {
  try {
    const phase = projectService.updatePhase(
      req.params.projectId,
      req.params.phaseId,
      req.body
    );
    if (phase) {
      res.json(ResponseUtil.success(phase, '阶段更新成功'));
    } else {
      res.json(ResponseUtil.error('阶段不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/projects/:projectId/phases/:phaseId', (req, res) => {
  try {
    const result = projectService.deletePhase(
      req.params.projectId,
      req.params.phaseId
    );
    if (result) {
      res.json(ResponseUtil.success(null, '阶段删除成功'));
    } else {
      res.json(ResponseUtil.error('阶段不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/milestones', (req, res) => {
  try {
    const milestone = projectService.addMilestone(req.params.projectId, req.body);
    if (milestone) {
      res.json(ResponseUtil.success(milestone, '里程碑添加成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/projects/:projectId/milestones/:milestoneId', (req, res) => {
  try {
    const milestone = projectService.updateMilestone(
      req.params.projectId,
      req.params.milestoneId,
      req.body
    );
    if (milestone) {
      res.json(ResponseUtil.success(milestone, '里程碑更新成功'));
    } else {
      res.json(ResponseUtil.error('里程碑不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/projects/:projectId/milestones/:milestoneId', (req, res) => {
  try {
    const result = projectService.deleteMilestone(
      req.params.projectId,
      req.params.milestoneId
    );
    if (result) {
      res.json(ResponseUtil.success(null, '里程碑删除成功'));
    } else {
      res.json(ResponseUtil.error('里程碑不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

module.exports = router;
