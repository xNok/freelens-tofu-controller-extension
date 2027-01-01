/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { Renderer } from "@freelensapp/extensions";
import { TerraformPreferencesStore } from "../common/store";
import {
  withDetailsErrorBoundary,
  withMenuItemErrorBoundary,
  withPageErrorBoundary,
  withPreferenceErrorBoundary,
} from "./components/error-boundary";
import { TerraformDetails } from "./details/terraform-details-v1alpha2";
import { TerraformIcon } from "./icons";
import { Terraform } from "./k8s/terraform/terraform-v1alpha2";
import { TerraformApprovePlanMenuItem } from "./menus/terraform-approve-plan-menu-item";
import { TerraformBreakGlassMenuItem } from "./menus/terraform-break-glass-menu-item";
import { TerraformForceUnlockMenuItem } from "./menus/terraform-force-unlock-menu-item";
import { TerraformReconcileMenuItem } from "./menus/terraform-reconcile-menu-item";
import { TerraformReplanMenuItem } from "./menus/terraform-replan-menu-item";
import { TerraformShowPlanMenuItem } from "./menus/terraform-show-plan-menu-item";
import { TerraformSuspendToggleMenuItem } from "./menus/terraform-suspend-toggle-menu-item";
import { PAGE_IDS, pageUrl } from "./navigation";
import { TerraformNewPage } from "./pages/terraform-new-page";
import { TerraformOverviewPage } from "./pages/terraform-overview-page";
import { TerraformsPage } from "./pages/terraforms-page-v1alpha2";
import { TerraformPreferenceHint, TerraformPreferenceInput } from "./preferences/terraform-preference";

// In menu order.
const menuItems = [
  TerraformReconcileMenuItem,
  TerraformSuspendToggleMenuItem,
  TerraformApprovePlanMenuItem,
  TerraformReplanMenuItem,
  TerraformShowPlanMenuItem,
  TerraformForceUnlockMenuItem,
  TerraformBreakGlassMenuItem,
];

// Every page, panel, menu item and preference renders inside an error boundary, so that an error it throws stays in
// its place instead of replacing the whole cluster view. Each registration field is mapped through its wrapper, so an
// entry added to it is wrapped too.
export default class TofuControllerRenderer extends Renderer.LensExtension {
  async onActivate() {
    await TerraformPreferencesStore.getInstanceOrCreate().loadExtension(this);
  }

  appPreferences: Renderer.LensExtension["appPreferences"] = [
    {
      title: "Tofu Controller",
      components: {
        Input: () => <TerraformPreferenceInput />,
        Hint: () => <TerraformPreferenceHint />,
      },
    },
  ].map((registration) => withPreferenceErrorBoundary(this, registration));

  kubeObjectDetailItems: Renderer.LensExtension["kubeObjectDetailItems"] = [
    Renderer.K8sApi.detailsFor(Terraform, {
      priority: 10,
      Details: TerraformDetails,
    }),
  ].map((registration) => withDetailsErrorBoundary(this, registration));

  clusterPages: Renderer.LensExtension["clusterPages"] = [
    {
      id: PAGE_IDS.overview,
      components: {
        Page: () => <TerraformOverviewPage extension={this} />,
      },
    },
    {
      id: PAGE_IDS.terraforms,
      components: {
        Page: () => <TerraformsPage extension={this} />,
      },
    },
    {
      id: PAGE_IDS.newTerraform,
      components: {
        Page: () => <TerraformNewPage extension={this} />,
      },
    },
  ].map((registration) => withPageErrorBoundary(this, registration));

  clusterPageMenus = [
    {
      id: "tofu-controller",
      title: "Tofu Controller",
      components: {
        Icon: TerraformIcon,
      },
    },
    {
      parentId: "tofu-controller",
      target: { pageId: PAGE_IDS.overview },
      title: "Overview",
      components: {
        Icon: () => null,
      },
    },
    {
      parentId: "tofu-controller",
      target: { pageId: PAGE_IDS.terraforms },
      title: "Terraforms",
      components: {
        Icon: () => null,
      },
    },
  ];

  // The extension presents Terraforms on its own pages, so the host leaves them out of its Custom Resources tree.
  customResources = [Terraform];

  kubeObjectMenuItems: Renderer.LensExtension["kubeObjectMenuItems"] = menuItems
    .map((MenuItem) => Renderer.K8sApi.menuItemFor(Terraform, { MenuItem }))
    .map((registration) => withMenuItemErrorBoundary(this, registration));

  commands = [
    {
      id: "tofu-controller.overview",
      title: "Tofu Controller: open overview",
      action: ({ navigate }: { navigate: (url: string) => void }) => navigate(pageUrl(this, PAGE_IDS.overview)),
    },
    {
      id: "tofu-controller.terraforms.list",
      title: "Tofu Controller: open Terraform list",
      action: ({ navigate }: { navigate: (url: string) => void }) => navigate(pageUrl(this, PAGE_IDS.terraforms)),
    },
    {
      id: "tofu-controller.terraforms.new",
      title: "Tofu Controller: new Terraform resource",
      action: ({ navigate }: { navigate: (url: string) => void }) => navigate(pageUrl(this, PAGE_IDS.newTerraform)),
    },
  ];
}
