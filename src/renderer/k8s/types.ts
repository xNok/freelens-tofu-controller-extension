import { Renderer } from "@freelensapp/extensions";

export interface TerraformKubeObjectCRD extends Renderer.K8sApi.LensExtensionKubeObjectCRD {
  title: string;
}
