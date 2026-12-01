<template>
  <section class="order-note" aria-label="备注">
    <div class="note-header">
      <span class="note-label">备注</span>
      <span v-if="state?.pending" class="note-muted" role="status">已保存 · 待导出</span>
      <span v-if="state && !editing && !content" class="note-empty">暂无备注</span>
      <el-button v-if="state && !editing" class="note-edit" text size="small" @click="beginEdit">
        {{ content ? '编辑备注' : '添加备注' }}
      </el-button>
      <el-button v-if="loadError" class="note-edit" text size="small" @click="refresh">重试</el-button>
    </div>

    <p v-if="loadError" class="note-muted" role="status">暂时无法读取备注</p>

    <div v-if="editing" class="note-editor">
      <el-input
        ref="input"
        v-model="draft"
        type="textarea"
        :rows="3"
        :disabled="saving"
        aria-label="编辑备注"
        placeholder="记录待补资料、客户临时交代或下次跟进事项"
      />
      <div class="note-actions">
        <el-button size="small" :disabled="saving" @click="editing = false">取消</el-button>
        <el-button size="small" type="primary" :loading="saving" :disabled="!dirty" @click="save">保存</el-button>
      </div>
    </div>

    <template v-else-if="content">
      <p ref="preview" class="note-text" :class="{ 'note-text-collapsed': !expanded }">{{ content }}</p>
      <el-button v-if="overflow || expanded" text size="small" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? '收起备注' : '查看全部' }}
      </el-button>
    </template>

    <el-dialog
      v-model="leaveDialog"
      title="未保存的备注"
      width="360px"
      :close-on-click-modal="false"
      :close-on-press-escape="!saving"
      :show-close="!saving"
      @close="finishLeave(false)"
    >
      <p class="note-dialog-message">当前订单的备注有未保存的修改。</p>
      <template #footer>
        <el-button :disabled="saving" @click="finishLeave(false)">继续编辑</el-button>
        <el-button :disabled="saving" @click="discardAndLeave">放弃更改</el-button>
        <el-button type="primary" :loading="saving" @click="saveAndLeave">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useAccountWork } from '../useAccountWork.js'

const props = defineProps({
  order: { type: Object, required: true },
  userId: { type: Number, required: true },
})

const api = window.electronAPI
const state = ref(null)
const loadError = ref(false)
const editing = ref(false)
const saving = ref(false)
const draft = ref('')
const original = ref('')
const baseVersions = ref([])
const input = ref(null)
const preview = ref(null)
const expanded = ref(false)
const overflow = ref(false)
const leaveDialog = ref(false)
let request = 0
let leavePrompt
let resolveLeave

const content = computed(() => state.value?.content ?? '')
const dirty = computed(() => editing.value && draft.value !== original.value)
const runAccountWork = useAccountWork({ hasDraft: () => dirty.value })

async function refresh() {
  if (saving.value) return
  const key = ++request
  try {
    const result = await api.getOrderNote(props.userId, props.order.id)
    if (key !== request) return
    if (result) state.value = result
    loadError.value = !result
  } catch {
    if (key === request) loadError.value = true
  }
}

async function beginEdit() {
  original.value = content.value
  draft.value = content.value
  baseVersions.value = state.value.versionIds
  editing.value = true
  await nextTick()
  input.value?.focus()
}

async function save() {
  if (saving.value) return false
  if (!dirty.value) return true
  ++request
  saving.value = true
  try {
    const result = await runAccountWork(() => api.saveOrderNote(props.userId, props.order.id, {
      content: draft.value,
      parents: [...baseVersions.value],
    }))
    if (!result?.success) throw new Error(result?.error)
    state.value = result
    loadError.value = false
    editing.value = false
    return true
  } catch {
    ElMessage.error('备注保存失败，已保留输入内容，可重试。')
    return false
  } finally {
    saving.value = false
    refresh()
  }
}

function confirmLeave() {
  if (saving.value) return false
  if (!dirty.value) return true
  leavePrompt ??= new Promise(resolve => { resolveLeave = resolve })
  leaveDialog.value = true
  return leavePrompt
}

function finishLeave(allowed) {
  leaveDialog.value = false
  resolveLeave?.(allowed)
  resolveLeave = null
  leavePrompt = null
}

function discardAndLeave() {
  editing.value = false
  finishLeave(true)
}

async function saveAndLeave() {
  if (await save()) finishLeave(true)
}

function measurePreview() {
  if (preview.value && !expanded.value) {
    overflow.value = preview.value.scrollHeight > preview.value.clientHeight + 1
  }
}

const observer = new ResizeObserver(measurePreview)
watch(preview, el => {
  observer.disconnect()
  if (el) observer.observe(el)
})
watch([content, expanded], measurePreview, { flush: 'post' })
watch(() => props.order, refresh, { immediate: true })
onBeforeUnmount(() => {
  ++request
  observer.disconnect()
  finishLeave(false)
})

defineExpose({ confirmLeave })
</script>

<style scoped>
.order-note {
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--gt-border);
  min-width: 0;
}

.note-header,
.note-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.note-dialog-message {
  margin: 0;
}

.note-editor :deep(.el-textarea) {
  margin-top: 6px;
}

.note-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--gt-text-main);
}

.note-muted,
.note-empty {
  margin: 0;
  font-size: 12px;
  color: var(--gt-text-muted);
}

.note-edit {
  margin-left: auto;
}

.note-text {
  margin: 2px 0 0;
  color: var(--gt-text-main);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.note-text-collapsed {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.note-actions {
  justify-content: flex-end;
  margin-top: 8px;
}

</style>
