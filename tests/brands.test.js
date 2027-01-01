import test from 'node:test'
import assert from 'node:assert/strict'
import { brandPatterns, modelBrand } from '../src/brands.js'

test('每种内置模型头像都能通过名称识别', () => {
  for (const key of Object.keys(brandPatterns)) {
    assert.equal(modelBrand(key.replace(/-color$/, '')), key)
  }
})

test('头像识别兼容大小写、中文、版本号和常用模型 ID', () => {
  const examples = {
    'muse-color': ['muse', 'Muse-1.5', 'MUSE2', '缪斯'],
    'zhipu-color': ['Glm-5.4', 'GLM4.5-Air', '智谱清言', 'Z.ai', 'zai-org/GLM-4.7', 'ＧＬＭ－５'],
    'chatglm-color': ['ChatGLM3-6B'],
    'kimi-color': ['moonshotai/Kimi-K2.5', '月之暗面'],
    'gemma-color': ['google/gemma-3'],
    'gemini-color': ['gemini4-he'],
    'qwen-color': ['Qwen4-max', '千问3.8flash', '通义千问'],
    'deepseek-color': ['DeepSeek4.1-flash', 'ds4.1f'],
    'doubao-color': ['豆包自动', 'doubao-auto'],
    'claude-color': ['Claude5.6-sonnet', 'Opus-4', 'aws/claude-4'],
    'minimax-color': ['MiniMax-M2.5'],
    'hunyuan-color': ['腾讯混元', 'hy', '腾讯HY', 'HY3-preview', 'Tencent/HY-3.0', 'ＴｅｎｃｅｎｔＨＹ'],
    'aws-color': ['ergo', '亚马逊 Ergo', 'AmazonErgo', 'aws/ergo-1', 'ERGO2.5', 'amazon.ergo-v1:0'],
    'nova-color': ['amazon.nova-pro-v1:0'],
    'wenxin-color': ['文心一言'],
    'stepfun-color': ['Step-3.5-Flash', '阶跃星辰'],
    'meta-color': ['meta-llama/Llama-4'],
    xiaomimimo: ['MiMo-V2-Flash'],
    openai: ['gpt-6.1terra', 'o3-mini'],
  }
  for (const [key, names] of Object.entries(examples)) {
    for (const name of names) assert.equal(modelBrand(name), key, name)
  }
  assert.equal(modelBrand('自研模型 A'), undefined)
  for (const name of ['museum', 'hybrid', 'why', 'ergonomic', 'undergo']) assert.equal(modelBrand(name), undefined)
})
