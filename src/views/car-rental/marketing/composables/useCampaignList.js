import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'

// 营销活动列表页共享逻辑：搜索、分页、加载、状态流转
// listRef 为页面传入的 mock 数据 ref（四种玩法各自的数据源）
export function useCampaignList(listRef) {
  const loading = ref(false)
  const queryParams = reactive({ name: '', status: undefined })
  const pagination = ref({
    current: 1,
    pageSize: 10,
    total: 0,
    position: ['bottomCenter'],
    showQuickJumper: true,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (total) => `共 ${total} 条`,
  })

  const fetchData = async () => {
    loading.value = true
    try {
      let list = [...listRef.value]
      if (queryParams.name) {
        list = list.filter((item) => item.name.includes(queryParams.name))
      }
      if (queryParams.status) {
        list = list.filter((item) => item.status === queryParams.status)
      }
      pagination.value.total = list.length
      const start = (pagination.value.current - 1) * pagination.value.pageSize
      return list.slice(start, start + pagination.value.pageSize)
    } finally {
      loading.value = false
    }
  }

  const dataList = ref([])

  const reload = async () => {
    dataList.value = await fetchData()
  }

  const handleSearch = () => {
    pagination.value.current = 1
    reload()
  }

  const handleReset = () => {
    queryParams.name = ''
    queryParams.status = undefined
    pagination.value.current = 1
    reload()
  }

  const handleTableChange = (pag) => {
    pagination.value.current = pag.current
    pagination.value.pageSize = pag.pageSize
    reload()
  }

  const changeStatus = (record, newStatus, actionLabel) => {
    Modal.confirm({
      title: `${actionLabel}活动`,
      content: `确定要${actionLabel}「${record.name}」吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        const target = listRef.value.find((item) => item.id === record.id)
        if (target) target.status = newStatus
        message.success(`已${actionLabel}活动「${record.name}」`)
        reload()
      },
    })
  }

  const handleActivate = (record) => changeStatus(record, 'ACTIVE', '生效')
  const handlePause = (record) => changeStatus(record, 'PAUSED', '暂停')
  const handleResume = (record) => changeStatus(record, 'ACTIVE', '恢复')
  const handleEnd = (record) => changeStatus(record, 'ENDED', '结束')
  const handleDelete = (record) => {
    Modal.confirm({
      title: '删除活动',
      content: `确定要删除草稿活动「${record.name}」吗？`,
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
      onOk: () => {
        const idx = listRef.value.findIndex((item) => item.id === record.id)
        if (idx !== -1) listRef.value.splice(idx, 1)
        message.success('删除成功')
        reload()
      },
    })
  }

  const statusCount = computed(() => {
    const all = listRef.value
    return {
      all: all.length,
      ACTIVE: all.filter((x) => x.status === 'ACTIVE').length,
      DRAFT: all.filter((x) => x.status === 'DRAFT').length,
      PAUSED: all.filter((x) => x.status === 'PAUSED').length,
      ENDED: all.filter((x) => x.status === 'ENDED').length,
    }
  })

  reload()

  return {
    loading,
    queryParams,
    pagination,
    dataList,
    reload,
    handleSearch,
    handleReset,
    handleTableChange,
    handleActivate,
    handlePause,
    handleResume,
    handleEnd,
    handleDelete,
    statusCount,
  }
}
