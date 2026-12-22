<template>
  <div style="margin-right: 12px">
    <a-space>
      <a-dropdown>
        <template #overlay>
          <a-menu>
            <a-sub-menu key="switch-system" title="切换系统">
              <a-menu-item
                v-for="sys in systems"
                :key="sys.path"
                @click="handleSwitchSystem(sys.path)"
              >
                <span>{{ sys.title }}</span>
              </a-menu-item>
            </a-sub-menu>
            <a-menu-divider />
            <a-menu-item>
              <span>修改密码</span>
            </a-menu-item>
            <a-menu-item @click="handleTimezoneSwitch">
              <span>切换时区</span>
            </a-menu-item>
            <a-menu-item @click="handleLogout">
              <span>退出登录</span>
            </a-menu-item>
          </a-menu>
        </template>
        <div class="flex items-center justify-center gap-2">
          <a-avatar shape="square" size="small">
            <template #icon>
              <UserOutlined />
            </template>
          </a-avatar>
          <div>{{ currentUser.nickname }}</div>
        </div>
      </a-dropdown>
    </a-space>

    <timezone-switch-modal v-model="timezoneSwitchModalVisible" @switch="handleTimezoneChange" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Modal } from 'ant-design-vue'
import { UserOutlined } from '@ant-design/icons-vue'
import TimezoneSwitchModal from './TimezoneSwitchModal.vue'

defineProps(['currentUser', 'systems', 'currentSystemTitle'])
const emit = defineEmits(['switchSystem'])

const router = useRouter()
const timezoneSwitchModalVisible = ref(false)

const handleSwitchSystem = (path) => {
  emit('switchSystem', path)
}

const handleLogout = () => {
  Modal.confirm({
    title: '退出登录',
    content: '退出后需重新登录。',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      router.push('/login')
    },
  })
}

const handleTimezoneSwitch = () => {
  timezoneSwitchModalVisible.value = true
}

const handleTimezoneChange = (data) => {
  console.log('时区切换:', data)
}
</script>
