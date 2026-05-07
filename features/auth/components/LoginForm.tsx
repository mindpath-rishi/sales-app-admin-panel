"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Form, Input } from "antd";
import { useTranslations } from "next-intl";
import { useLogin } from "@/features/auth/hooks/useLogin";

const schema = z.object({
  userLoginId: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const t = useTranslations("auth");
  const { login, isLoading } = useLogin();

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { userLoginId: "", password: "" },
  });

  return (
    <Form
      layout="vertical"
      onFinish={handleSubmit((values) => login(values))}
      className="w-full max-w-sm"
    >
      <Form.Item
        label={t("username")}
        validateStatus={errors.userLoginId ? "error" : undefined}
        help={errors.userLoginId?.message}
      >
        <Controller
          name="userLoginId"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              placeholder="Enter username"
              autoComplete="username"
            />
          )}
        />
      </Form.Item>
      <Form.Item
        label={t("password")}
        validateStatus={errors.password ? "error" : undefined}
        help={errors.password?.message}
      >
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <Input.Password {...field} placeholder="Enter password" />
          )}
        />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={isLoading} block>
          {t("submit")}
        </Button>
      </Form.Item>
    </Form>
  );
}
