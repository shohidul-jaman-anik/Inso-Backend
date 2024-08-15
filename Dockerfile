FROM node:latest
WORKDIR /root/inso-backend
COPY ./package* ./
RUN npm  install
COPY . .
COPY ./.env ./
EXPOSE 5000
CMD ["npm","start"]

