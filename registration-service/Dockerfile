FROM python:3.11-slim

# 设置工作目录
WORKDIR /app

# 构建参数：用于强制刷新代码层（不影响依赖层缓存）
# 使用方式: docker-compose build --build-arg CACHE_BUST=$(date +%s) registration-service
ARG CACHE_BUST=1

# 设置环境变量
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/root/.local/bin:$PATH"

# 安装系统依赖（如果需要）
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# 先复制依赖文件（这层会被缓存，除非 requirements.txt 变化）
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 最后复制代码（这层会在代码变化时重新构建）
COPY . .

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# 启动命令
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]