import "ant-design-vue/dist/antd.css";
import "@ant-design-vue/pro-layout/dist/style.css";
import "virtual:windi.css";
import "./assets/main.css";

import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import Antd from "ant-design-vue";
import ProLayout from "@ant-design-vue/pro-layout";

const app = createApp(App);

app.use(router);
app.use(Antd);
app.use(ProLayout);

app.mount("#app");
